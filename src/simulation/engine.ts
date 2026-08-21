import {
  CircuitComponent,
  Wire,
  SimulationState,
  SimulationError,
  PinState,
} from '../types/circuit';

// Web Audio synthesizer for buzzer simulation
class SoundSynthesizer {
  private ctx: AudioContext | null = null;
  private osc: OscillatorNode | null = null;
  private gain: GainNode | null = null;
  private currentFreq = 0;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
  }

  playTone(freq: number) {
    this.initCtx();
    if (!this.ctx) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    if (freq <= 0) {
      this.stopTone();
      return;
    }

    if (!this.osc) {
      try {
        this.osc = this.ctx.createOscillator();
        this.gain = this.ctx.createGain();
        this.osc.type = 'square';
        this.osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        this.gain.gain.setValueAtTime(0.08, this.ctx.currentTime); // pleasant safe volume
        this.osc.connect(this.gain);
        this.gain.connect(this.ctx.destination);
        this.osc.start();
        this.currentFreq = freq;
      } catch (e) {
        // AudioContext policy
      }
    } else if (this.currentFreq !== freq) {
      try {
        this.osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        this.currentFreq = freq;
      } catch (e) {}
    }
  }

  stopTone() {
    if (this.osc) {
      try {
        this.osc.stop();
        this.osc.disconnect();
      } catch (e) {}
      this.osc = null;
    }
    this.currentFreq = 0;
  }
}

export const soundSynth = new SoundSynthesizer();

export interface SimulationStepResult {
  nextState: SimulationState;
  updatedComponents: CircuitComponent[];
  updatedWires: Wire[];
}

export class CircuitSimulator {
  private netGraph: Map<string, Set<string>> = new Map(); // pinKey -> Set of connected pinKeys
  private pinVoltages: Map<string, number> = new Map(); // pinKey -> Voltage
  private isRunning = false;
  private timeMs = 0;

  public start() {
    this.isRunning = true;
    this.timeMs = 0;
  }

  public stop() {
    this.isRunning = false;
    soundSynth.stopTone();
  }

  public simulateStep(
    components: CircuitComponent[],
    wires: Wire[],
    dtMs: number
  ): SimulationState {
    this.timeMs += dtMs;
    const currentState: SimulationState = {
      isRunning: this.isRunning,
      timeMs: this.timeMs,
      elapsedMs: this.timeMs,
      fps: 60,
      speedMultiplier: 1,
      errors: [],
      serialLogs: [],
      serialPlotData: [],
      oledBuffer: { lines: [], graphics: [] },
      lcdBuffer: { line1: '', line2: '' },
      audioTone: { freq: 0, active: false },
      servoAngles: {},
      ledBrightnesses: {},
      rgbColors: {},
      relayStates: {},
      pinVoltages: {},
      nodeVoltages: {},
    };

    const res = this.solveCircuit(components, wires, currentState, dtMs);
    
    // Convert pinVoltages map to record
    const pinVoltagesObj: Record<string, number> = {};
    this.pinVoltages.forEach((v, k) => {
      pinVoltagesObj[k] = v;
    });

    return {
      ...res.nextState,
      pinVoltages: pinVoltagesObj,
    };
  }

  private getPinKey(compId: string, pinId: string): string {
    return `${compId}:${pinId}`;
  }

  public solveCircuit(
    components: CircuitComponent[],
    wires: Wire[],
    currentState: SimulationState,
    dtMs: number
  ): SimulationStepResult {
    const errors: SimulationError[] = [];
    this.netGraph.clear();
    this.pinVoltages.clear();

    // 1. Build Adjacency Graph from Wires & Internal Component Connections (Breadboard, switches, pushbuttons)
    const addEdge = (p1: string, p2: string) => {
      if (!this.netGraph.has(p1)) this.netGraph.set(p1, new Set());
      if (!this.netGraph.has(p2)) this.netGraph.set(p2, new Set());
      this.netGraph.get(p1)!.add(p2);
      this.netGraph.get(p2)!.add(p1);
    };

    // Add Wire connections
    for (const wire of wires) {
      const p1 = this.getPinKey(wire.fromCompId, wire.fromPinId);
      const p2 = this.getPinKey(wire.toCompId, wire.toPinId);
      addEdge(p1, p2);
    }

    // Add Internal Connections
    for (const comp of components) {
      if (comp.type === 'pushbutton') {
        if (comp.properties?.isPressed) {
          // Pushbutton pressed connects left pins to right pins
          addEdge(this.getPinKey(comp.id, 'pin1'), this.getPinKey(comp.id, 'pin3'));
          addEdge(this.getPinKey(comp.id, 'pin2'), this.getPinKey(comp.id, 'pin4'));
          addEdge(this.getPinKey(comp.id, 'pin1'), this.getPinKey(comp.id, 'pin4'));
        }
        // Internally top and bottom pins on each side are connected
        addEdge(this.getPinKey(comp.id, 'pin1'), this.getPinKey(comp.id, 'pin2'));
        addEdge(this.getPinKey(comp.id, 'pin3'), this.getPinKey(comp.id, 'pin4'));
      } else if (comp.type === 'switch') {
        if (comp.properties?.position === 'left') {
          addEdge(this.getPinKey(comp.id, 'com'), this.getPinKey(comp.id, 'pin1'));
        } else {
          addEdge(this.getPinKey(comp.id, 'com'), this.getPinKey(comp.id, 'pin2'));
        }
      } else if (comp.type === 'relay') {
        const isEnergized = currentState.relayStates[comp.id] || false;
        if (isEnergized) {
          addEdge(this.getPinKey(comp.id, 'com'), this.getPinKey(comp.id, 'no'));
        } else {
          addEdge(this.getPinKey(comp.id, 'com'), this.getPinKey(comp.id, 'nc'));
        }
      }
    }

    // 2. Identify Power & Ground Source Nodes
    const powerSources: Array<{ pinKey: string; voltage: number }> = [];

    for (const comp of components) {
      for (const pin of comp.pins) {
        const pinKey = this.getPinKey(comp.id, pin.id);
        if (pin.type === 'ground' || pin.id.includes('GND') || pin.id === 'negative') {
          powerSources.push({ pinKey, voltage: 0.0 });
        } else if (pin.voltage !== undefined && pin.voltage > 0) {
          powerSources.push({ pinKey, voltage: pin.voltage });
        } else if (pin.state?.mode === 'OUTPUT') {
          // Microcontroller active output pin
          const v = pin.state.logicLevel === 1 ? (comp.properties?.voltage || 5.0) : 0.0;
          powerSources.push({ pinKey, voltage: v });
        } else if (pin.state?.mode === 'PWM') {
          const v = ((pin.state.pwmDuty || 0) / 255) * (comp.properties?.voltage || 5.0);
          powerSources.push({ pinKey, voltage: v });
        }
      }
    }

    // 3. Propagate Voltages across Connected Nets (BFS)
    const visited = new Set<string>();

    for (const src of powerSources) {
      if (visited.has(src.pinKey)) continue;

      const queue: string[] = [src.pinKey];
      visited.add(src.pinKey);
      this.pinVoltages.set(src.pinKey, src.voltage);

      while (queue.length > 0) {
        const current = queue.shift()!;
        const neighbors = this.netGraph.get(current);
        if (neighbors) {
          for (const next of neighbors) {
            if (!visited.has(next)) {
              visited.add(next);
              this.pinVoltages.set(next, src.voltage);
              queue.push(next);
            }
          }
        }
      }
    }

    // 4. Update Component Pin States & Actuator Calculations
    const updatedComponents: CircuitComponent[] = [];
    const ledBrightnesses: Record<string, number> = { ...currentState.ledBrightnesses };
    const rgbColors: Record<string, { r: number; g: number; b: number }> = { ...currentState.rgbColors };
    const servoAngles: Record<string, number> = { ...currentState.servoAngles };
    const relayStates: Record<string, boolean> = { ...currentState.relayStates };
    let activeBuzzerFreq = 0;

    for (const comp of components) {
      const updatedPins = comp.pins.map((pin) => {
        const pinKey = this.getPinKey(comp.id, pin.id);
        const voltage = this.pinVoltages.get(pinKey) ?? 0.0;
        const logicLevel = voltage >= 2.0 ? 1 : 0;

        const currentStateObj: PinState = pin.state || {
          voltage,
          logicLevel,
          mode: 'INPUT',
          pwmDuty: 0,
          currentMa: 0,
        };

        return {
          ...pin,
          state: {
            ...currentStateObj,
            voltage,
            logicLevel,
          },
        };
      });

      // Component specific logic & simulation
      if (comp.type === 'led') {
        const anodeV = this.pinVoltages.get(this.getPinKey(comp.id, 'anode')) || 0.0;
        const cathodeV = this.pinVoltages.get(this.getPinKey(comp.id, 'cathode')) || 0.0;
        const vDiff = anodeV - cathodeV;
        const forwardV = comp.properties?.forwardVoltage || 2.0;

        if (vDiff >= forwardV) {
          const brightness = Math.min(1.0, Math.max(0.1, (vDiff - forwardV) / 2.5 + 0.3));
          ledBrightnesses[comp.id] = brightness;

          // Check if connected directly across 5V with no resistor
          if (vDiff >= 4.5) {
            errors.push({
              id: `led_overcurrent_${comp.id}`,
              severity: 'warning',
              title: `High Current Risk on ${comp.label}`,
              description: `LED is receiving ~${vDiff.toFixed(1)}V with no current-limiting resistor. Add a 220Ω or 330Ω resistor to prevent burn-out.`,
              affectedComponentIds: [comp.id],
              fixRecommendation: 'Place a 220Ω resistor in series with the LED Anode.',
            });
          }
        } else {
          ledBrightnesses[comp.id] = 0.0;
        }
      } else if (comp.type === 'rgb-led') {
        const rV = this.pinVoltages.get(this.getPinKey(comp.id, 'red')) || 0.0;
        const gV = this.pinVoltages.get(this.getPinKey(comp.id, 'green')) || 0.0;
        const bV = this.pinVoltages.get(this.getPinKey(comp.id, 'blue')) || 0.0;
        const cathV = this.pinVoltages.get(this.getPinKey(comp.id, 'cathode')) || 0.0;

        const r = Math.min(255, Math.max(0, Math.round(((rV - cathV) / 5.0) * 255)));
        const g = Math.min(255, Math.max(0, Math.round(((gV - cathV) / 5.0) * 255)));
        const b = Math.min(255, Math.max(0, Math.round(((bV - cathV) / 5.0) * 255)));
        rgbColors[comp.id] = { r, g, b };
      } else if (comp.type === 'buzzer') {
        const posV = this.pinVoltages.get(this.getPinKey(comp.id, 'positive')) || 0.0;
        const negV = this.pinVoltages.get(this.getPinKey(comp.id, 'negative')) || 0.0;
        if (posV - negV >= 2.0) {
          activeBuzzerFreq = comp.properties?.freq || 1000;
        }
      } else if (comp.type === 'relay') {
        const inV = this.pinVoltages.get(this.getPinKey(comp.id, 'in')) || 0.0;
        relayStates[comp.id] = inV >= 2.5;
      } else if (comp.type === 'servo') {
        const targetAngle = comp.properties?.angleDeg ?? 90;
        servoAngles[comp.id] = targetAngle;
      }

      updatedComponents.push({
        ...comp,
        pins: updatedPins,
      });
    }

    // Check for Short Circuits (VCC directly connected to GND)
    for (const p1 of powerSources) {
      if (p1.voltage > 0) {
        for (const p2 of powerSources) {
          if (p2.voltage === 0) {
            // Check if there is a direct connection
            if (this.pinVoltages.get(p1.pinKey) === 0) {
              errors.push({
                id: 'short_circuit_detected',
                severity: 'critical',
                title: 'Short Circuit Detected!',
                description: `A power rail (+${p1.voltage}V) is directly shorted to Ground (0V). This will trip overcurrent protection or damage the board.`,
                fixRecommendation: 'Inspect wiring between power and ground terminals.',
              });
              break;
            }
          }
        }
      }
    }

    // Audio Output Playback
    if (currentState.isRunning) {
      const toneFreq = currentState.audioTone?.active
        ? currentState.audioTone.freq
        : activeBuzzerFreq;

      if (toneFreq > 0) {
        soundSynth.playTone(toneFreq);
      } else {
        soundSynth.stopTone();
      }
    } else {
      soundSynth.stopTone();
    }

    // Update Wires with active state and electron flow
    const updatedWires = wires.map((wire) => {
      const p1Key = this.getPinKey(wire.fromCompId, wire.fromPinId);
      const v = this.pinVoltages.get(p1Key) ?? 0.0;
      return {
        ...wire,
        activeState: {
          voltage: v,
          currentMa: v > 0.5 ? 15.0 : 0.0,
          logicLevel: v >= 2.0 ? 1 : 0,
        },
      };
    });

    return {
      nextState: {
        ...currentState,
        timeMs: currentState.timeMs + dtMs,
        errors,
        ledBrightnesses,
        rgbColors,
        servoAngles,
        relayStates,
      },
      updatedComponents,
      updatedWires,
    };
  }
}
