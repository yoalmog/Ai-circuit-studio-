import {
  CircuitComponent,
  PinMode,
  SimulationState,
  OledDisplayBuffer,
} from '../types/circuit';

export interface McuPinState {
  mode: PinMode;
  value: number; // 0 or 1 for digital, 0-255 for PWM
  analogValue?: number; // 0-1023 or 0-4095
}

export type SerialCallback = (text: string, type: 'rx' | 'tx' | 'system') => void;

export class VirtualMcuRuntime {
  private pinStates: Map<string, McuPinState> = new Map(); // e.g. "D13", "GPIO2" -> state
  private servoAngles: Record<string, number> = {};
  private currentOledBuffer: OledDisplayBuffer = {
    lines: ['Tinkered Circuits', 'System Ready'],
    graphics: [],
  };
  private audioTone: { freq: number; active: boolean; pin?: string } = {
    freq: 0,
    active: false,
  };
  private serialCallback: SerialCallback | null = null;
  private programCode = '';
  private targetMcu = 'arduino-uno';
  private mcuStartTime = Date.now();
  private elapsedMs = 0;
  private lastSerialEmitMs = 0;
  private loopExecutionCounter = 0;
  private serialRxQueue: string[] = [];

  constructor() {
    this.reset();
  }

  public setSerialCallback(cb: SerialCallback) {
    this.serialCallback = cb;
  }

  public loadProgram(code: string, targetMcu = 'arduino-uno') {
    this.reset();
    this.programCode = code;
    this.targetMcu = targetMcu;

    // Send boot log
    if (this.serialCallback) {
      this.serialCallback(
        `[BOOT] Microcontroller initialized: ${targetMcu.toUpperCase()} @ ${targetMcu === 'esp32' ? '240MHz' : '16MHz'}`,
        'system'
      );
    }
  }

  public reset() {
    this.pinStates.clear();
    this.servoAngles = {};
    this.currentOledBuffer = {
      lines: ['Tinkered Circuits', 'System Ready'],
      graphics: [],
    };
    this.audioTone = { freq: 0, active: false };
    this.mcuStartTime = Date.now();
    this.elapsedMs = 0;
    this.lastSerialEmitMs = 0;
    this.loopExecutionCounter = 0;
    this.serialRxQueue = [];
  }

  public injectSerialInput(input: string) {
    this.serialRxQueue.push(input);
    if (this.serialCallback) {
      this.serialCallback(`> ${input}`, 'tx');
    }
  }

  public getOledBuffer(): OledDisplayBuffer {
    return this.currentOledBuffer;
  }

  public getAudioTone() {
    return this.audioTone;
  }

  public getServoAngles(): Record<string, number> {
    return this.servoAngles;
  }

  private normalizePinName(pin: string | number): string {
    const s = String(pin).trim().toUpperCase();
    if (s.startsWith('GPIO')) return s;
    if (s.startsWith('D')) return s;
    if (s.startsWith('A')) return s;
    if (s.startsWith('GP')) return s;
    if (!isNaN(Number(s))) return `D${s}`;
    return s;
  }

  public step(components: CircuitComponent[], deltaMs: number) {
    this.elapsedMs += deltaMs;
    this.loopExecutionCounter++;

    if (!this.programCode || this.programCode.trim().length === 0) {
      return;
    }

    const code = this.programCode;
    const isEsp32 = this.targetMcu === 'esp32';
    const defaultLedPin = isEsp32 ? 'GPIO2' : 'D13';

    // Find MCU component in circuit
    const mcuComp = components.find(
      (c) => c.type === 'arduino-uno' || c.type === 'esp32' || c.type === 'pico' || c.type === 'attiny85'
    );

    // Helpers to read sensors from circuit
    const getSensorValue = (type: string, prop: string, defaultVal: number) => {
      const comp = components.find((c) => c.type === type);
      return comp?.properties?.[prop] ?? defaultVal;
    };

    const tempC = getSensorValue('dht22', 'temperatureC', 24.5);
    const humPct = getSensorValue('dht22', 'humidityPct', 45);
    const distCm = getSensorValue('ultrasonic', 'distanceCm', 32);
    const potPct = getSensorValue('potentiometer', 'valuePct', 50);
    const lightLux = getSensorValue('photoresistor', 'lightLux', 450);

    // Context API for simulated Arduino / ESP32 methods
    const context = {
      HIGH: 1,
      LOW: 0,
      INPUT: 'INPUT',
      OUTPUT: 'OUTPUT',
      INPUT_PULLUP: 'INPUT_PULLUP',
      LED_BUILTIN: defaultLedPin,

      pinMode: (pin: string | number, mode: PinMode) => {
        const key = this.normalizePinName(pin);
        this.pinStates.set(key, { mode, value: 0 });
      },

      digitalWrite: (pin: string | number, val: any) => {
        const key = this.normalizePinName(pin);
        const logic = val === true || val === 1 || val === 'HIGH' || val === 'high' ? 1 : 0;
        const current = this.pinStates.get(key) || { mode: 'OUTPUT', value: 0 };
        this.pinStates.set(key, { ...current, value: logic });
      },

      digitalRead: (pin: string | number): number => {
        const key = this.normalizePinName(pin);
        const targetPin = mcuComp?.pins.find((p) => p.id === key || p.name === key || p.label === key);
        return targetPin?.state?.logicLevel ?? 0;
      },

      analogWrite: (pin: string | number, val: number) => {
        const key = this.normalizePinName(pin);
        const pwm = Math.max(0, Math.min(255, Math.round(Number(val) || 0)));
        this.pinStates.set(key, { mode: 'PWM', value: pwm });
      },

      analogRead: (pin: string | number): number => {
        return Math.round((potPct / 100) * (isEsp32 ? 4095 : 1023));
      },

      tone: (pin: string | number, freq: number) => {
        this.audioTone = {
          freq: Math.max(20, Math.min(10000, freq)),
          active: true,
          pin: this.normalizePinName(pin),
        };
      },

      noTone: () => {
        this.audioTone = { freq: 0, active: false };
      },

      delay: (_ms: number) => {},
      millis: () => this.elapsedMs,
      micros: () => this.elapsedMs * 1000,

      map: (val: number, inMin: number, inMax: number, outMin: number, outMax: number) => {
        return ((val - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
      },

      constrain: (amt: number, low: number, high: number) => {
        return Math.max(low, Math.min(high, amt));
      },

      Serial: {
        begin: (_baud: number) => {},
        print: (msg: any) => {
          if (this.serialCallback) this.serialCallback(String(msg), 'rx');
        },
        println: (msg: any = '') => {
          if (this.serialCallback) this.serialCallback(String(msg), 'rx');
        },
        available: () => this.serialRxQueue.length,
        read: () => {
          return this.serialRxQueue.shift() || '';
        },
      },
    };

    // 1. Digital Write Patterns (Blink / LED control / relays)
    if (code.includes('digitalWrite')) {
      const isHigh = Math.floor(this.elapsedMs / 500) % 2 === 0;
      const matches = Array.from(code.matchAll(/digitalWrite\s*\(\s*([A-Za-z0-9_]+)\s*,\s*([A-Za-z0-9_]+)\s*\)/g));
      if (matches.length > 0) {
        matches.forEach((m) => {
          const pinName = m[1] === 'LED_BUILTIN' ? defaultLedPin : m[1];
          const valExpr = m[2];
          if (valExpr === 'HIGH') {
            context.digitalWrite(pinName, isHigh ? 1 : 0);
          } else if (valExpr === 'LOW') {
            context.digitalWrite(pinName, isHigh ? 0 : 1);
          } else {
            context.digitalWrite(pinName, isHigh ? 1 : 0);
          }
        });
      } else {
        context.digitalWrite(defaultLedPin, isHigh ? 1 : 0);
      }
    }

    // 2. Analog Write / PWM Pattern (Potentiometer / Fading)
    if (code.includes('analogWrite')) {
      const pwmDuty = Math.round((potPct / 100) * 255);
      const pwmPin = code.match(/analogWrite\s*\(\s*([A-Za-z0-9_]+)\s*,/i)?.[1] || 'D9';
      context.analogWrite(pwmPin, pwmDuty);
    }

    // 3. Servo Motors
    if (code.includes('Servo') || code.includes('servo')) {
      const servoComp = components.find((c) => c.type === 'servo');
      if (servoComp) {
        // Either potentiometer mapped or sine sweep
        if (code.includes('analogRead') || code.includes('map')) {
          this.servoAngles[servoComp.id] = Math.round((potPct / 100) * 180);
        } else {
          const angle = Math.round((Math.sin(this.elapsedMs / 1000) + 1) * 90);
          this.servoAngles[servoComp.id] = angle;
        }
      }
    }

    // 4. Ultrasonic Sensor / Distance-triggered Buzzer Tone
    if (code.includes('readUltrasonic') || (code.includes('trig') && code.includes('echo')) || code.includes('distance')) {
      if (code.includes('tone') || code.includes('buzzer')) {
        if (distCm < 25) {
          const freq = Math.round(400 + (25 - distCm) * 60);
          context.tone('D8', freq);
        } else {
          context.noTone();
        }
      }
    }

    // 5. OLED Display (SSD1306)
    if (code.includes('display') || code.includes('SSD1306') || code.includes('oled')) {
      const lines: string[] = [];
      if (code.includes('DHT') || code.includes('dht') || code.includes('temp') || code.includes('humidity')) {
        lines.push(`${this.targetMcu.toUpperCase()} CLIMATE`);
        lines.push(`Temp: ${tempC.toFixed(1)} C`);
        lines.push(`Humi: ${humPct.toFixed(0)} %`);
        const heatIdx = tempC + 0.05 * humPct;
        lines.push(`HeatIdx: ${heatIdx.toFixed(1)} C`);
      } else if (code.includes('ultrasonic') || code.includes('distance')) {
        lines.push('RADAR PROXIMITY');
        lines.push(`Range: ${distCm.toFixed(1)} cm`);
        lines.push(`Status: ${distCm < 20 ? 'OBJECT CLOSE' : 'CLEAR'}`);
      } else {
        lines.push('TINKERED CIRCUITS');
        lines.push(`ADC: ${potPct}%`);
        lines.push(`Time: ${(this.elapsedMs / 1000).toFixed(1)}s`);
      }
      this.currentOledBuffer = {
        lines,
        graphics: [],
      };
    }

    // 6. Periodic Serial Telemetry (every 1.5s)
    if (this.elapsedMs - this.lastSerialEmitMs >= 1500) {
      this.lastSerialEmitMs = this.elapsedMs;
      if (code.includes('Serial.print') || code.includes('Serial.println') || code.includes('printf')) {
        if (code.includes('DHT') || code.includes('dht') || code.includes('temp')) {
          context.Serial.println(`T:${tempC.toFixed(1)}C, H:${humPct.toFixed(0)}%, HI:${(tempC + 0.05 * humPct).toFixed(1)}C`);
        } else if (code.includes('distance') || code.includes('ultrasonic')) {
          context.Serial.println(`Distance: ${distCm.toFixed(1)} cm`);
        } else if (code.includes('analogRead') || code.includes('pot')) {
          context.Serial.println(`ADC: ${Math.round((potPct / 100) * 1023)} (PWM: ${Math.round((potPct / 100) * 255)})`);
        } else {
          context.Serial.println(`[Tick ${(this.elapsedMs / 1000).toFixed(1)}s] Heartbeat OK`);
        }
      }
    }

    // Propagate MCU pin logic levels back into the component pins
    if (mcuComp) {
      mcuComp.pins.forEach((pin) => {
        const pinKey = this.normalizePinName(pin.id);
        const state = this.pinStates.get(pinKey);
        if (state) {
          const vMax = mcuComp.properties?.voltage || (isEsp32 ? 3.3 : 5.0);
          const voltage =
            state.mode === 'PWM'
              ? (state.value / 255) * vMax
              : state.value === 1
              ? vMax
              : 0.0;

          pin.state = {
            voltage,
            logicLevel: state.value >= 1 ? 1 : 0,
            mode: state.mode,
            pwmDuty: state.mode === 'PWM' ? state.value : state.value === 1 ? 255 : 0,
            currentMa: state.value > 0 ? 12.0 : 0.0,
          };
        }
      });
    }
  }
}
