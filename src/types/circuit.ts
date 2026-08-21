export type ComponentType =
  | 'arduino-uno'
  | 'arduino-nano'
  | 'arduino-mega'
  | 'esp32'
  | 'esp32-c3'
  | 'esp32-cam'
  | 'pico'
  | 'attiny85'
  | 'breadboard'
  | 'led'
  | 'rgb-led'
  | 'neopixel-ring'
  | 'rgb-matrix-8x8'
  | 'resistor'
  | 'capacitor'
  | 'potentiometer'
  | 'photoresistor'
  | 'pushbutton'
  | 'switch'
  | 'servo'
  | 'dc-motor'
  | 'motor-l298n'
  | 'buzzer'
  | 'relay'
  | 'oled-ssd1306'
  | 'lcd1602'
  | 'ultrasonic'
  | 'dht22'
  | 'bme280'
  | 'pir'
  | 'joystick'
  | 'battery-9v'
  | 'battery-aa4'
  | 'battery-18650-2s'
  | 'usb-power'
  | 'transistor-npn'
  | 'diode';

export type PinType =
  | 'power'
  | 'ground'
  | 'digital'
  | 'analog'
  | 'pwm'
  | 'i2c'
  | 'spi'
  | 'passive'
  | 'signal';

export type PinMode = 'INPUT' | 'OUTPUT' | 'INPUT_PULLUP' | 'PWM' | 'ANALOG';

export interface PinState {
  voltage: number; // in Volts (e.g. 5.0, 3.3, 0.0)
  logicLevel: number; // 0 (LOW), 1 (HIGH), or floating (-1)
  mode: PinMode;
  pwmDuty: number; // 0-255
  currentMa: number;
}

export interface PinDefinition {
  id: string;
  name: string;
  label: string;
  type: PinType;
  relX: number; // Relative coordinate in component SVG space (pixels)
  relY: number;
  voltage?: number;
  description?: string;
}

export interface Pin extends PinDefinition {
  state?: PinState;
}

export interface CircuitComponent {
  id: string;
  type: ComponentType;
  label: string;
  x: number;
  y: number;
  rotation: number; // 0, 90, 180, 270 degrees
  properties: Record<string, any>;
  pins: Pin[];
}

export interface Wire {
  id: string;
  fromCompId: string;
  fromPinId: string;
  toCompId: string;
  toPinId: string;
  color: string;
  style?: 'orthogonal' | 'bezier' | 'direct';
  activeState?: {
    voltage: number;
    currentMa: number;
    logicLevel: number;
  };
}

export interface SimulationError {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  affectedComponentIds?: string[];
  fixRecommendation?: string;
}

export interface SerialLogItem {
  id: string;
  timestamp: number;
  text: string;
  type: 'rx' | 'tx' | 'system';
}

export interface SerialPlotPoint {
  time: number;
  values: Record<string, number>;
}

export interface OledDisplayBuffer {
  lines: string[];
  graphics: Array<{
    type: 'text' | 'rect' | 'circle' | 'line' | 'gauge';
    x: number;
    y: number;
    w?: number;
    h?: number;
    r?: number;
    text?: string;
    value?: number;
  }>;
}

export interface SimulationState {
  isRunning: boolean;
  timeMs: number;
  fps: number;
  speedMultiplier: number;
  errors: SimulationError[];
  serialLogs: SerialLogItem[];
  serialPlotData: SerialPlotPoint[];
  oledBuffer: OledDisplayBuffer;
  lcdBuffer: { line1: string; line2: string };
  audioTone: { freq: number; active: boolean; pin?: string };
  servoAngles: Record<string, number>; // compId -> degrees (0-180)
  ledBrightnesses: Record<string, number>; // compId -> 0-1
  rgbColors: Record<string, { r: number; g: number; b: number }>;
  relayStates: Record<string, boolean>; // compId -> isEnergized
  pinVoltages?: Record<string, number>;
  nodeVoltages?: Record<string, number>;
  elapsedMs?: number;
}

export interface BOMItem {
  id: string;
  designator: string;
  name: string;
  category: string;
  description: string;
  package: string;
  qty: number;
  unitCost: number;
  totalCost: number;
  supplierUrl: string;
  partNumber: string;
}

export interface CircuitGenerationResult {
  name: string;
  description: string;
  targetMcu: 'arduino-uno' | 'esp32' | 'pico' | 'attiny85';
  components: CircuitComponent[];
  wires: Wire[];
  code: string;
  bom: Array<{ name: string; type: string; qty: number; reason: string }>;
  explanation: string;
}

export interface ErcIssue {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  componentId?: string;
  suggestedFix: string;
}

export interface ErcReport {
  summary: string;
  issues: ErcIssue[];
  recommendations: Array<{
    component: string;
    reason: string;
    specs: string;
  }>;
}

export interface LayoutOptimizationResult {
  optimizedComponents: CircuitComponent[];
  explanation: string;
  metrics: {
    wireCrossingsReduction: string;
    noiseReduction: string;
    areaUtilization: string;
  };
  signalIntegrityNotes?: string[];
}

export type ComponentCategory =
  | 'Microcontrollers'
  | 'Passive Components'
  | 'Sensors & Inputs'
  | 'Outputs & Actuators'
  | 'Power & Switches'
  | 'Integrated Circuits'
  | 'Display & Visuals';

export interface ComponentDefinition {
  type: ComponentType;
  name: string;
  category: ComponentCategory;
  description: string;
  width: number;
  height: number;
  defaultProperties: Record<string, any>;
  pins: PinDefinition[];
}

export interface CircuitProject {
  id: string;
  name: string;
  description?: string;
  version: string;
  createdAt: number;
  updatedAt: number;
  targetMcu: string;
  components: CircuitComponent[];
  wires: Wire[];
  code: string;
  preview?: {
    componentCount: number;
    wireCount: number;
    targetMcu: string;
  };
}

