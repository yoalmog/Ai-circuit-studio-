import { ComponentType, PinDefinition } from '../../types/circuit';

export interface ComponentMetadata {
  type: ComponentType;
  name: string;
  category: 'microcontrollers' | 'displays' | 'actuators' | 'sensors' | 'passives' | 'power';
  description: string;
  width: number;
  height: number;
  defaultProperties: Record<string, any>;
  pins: PinDefinition[];
  icon: string;
}

export const COMPONENT_CATALOG: Record<ComponentType, ComponentMetadata> = {
  'arduino-uno': {
    type: 'arduino-uno',
    name: 'Arduino Uno R3',
    category: 'microcontrollers',
    description: 'ATmega328P based 8-bit MCU, 14 digital pins (6 PWM), 6 analog pins, 5V operating voltage.',
    width: 220,
    height: 160,
    defaultProperties: {
      board: 'Arduino Uno R3',
      clockMhz: 16,
      voltage: 5.0,
    },
    icon: 'Cpu',
    pins: [
      // Top header (Digital 0-13, GND, AREF)
      { id: 'AREF', name: 'AREF', label: 'AREF', type: 'passive', relX: 42, relY: 10 },
      { id: 'GND_TOP', name: 'GND', label: 'GND', type: 'ground', relX: 54, relY: 10, voltage: 0 },
      { id: 'D13', name: 'D13', label: '13', type: 'digital', relX: 66, relY: 10, description: 'Built-in LED' },
      { id: 'D12', name: 'D12', label: '12', type: 'digital', relX: 78, relY: 10 },
      { id: 'D11', name: 'D11', label: '~11', type: 'pwm', relX: 90, relY: 10 },
      { id: 'D10', name: 'D10', label: '~10', type: 'pwm', relX: 102, relY: 10 },
      { id: 'D9', name: 'D9', label: '~9', type: 'pwm', relX: 114, relY: 10 },
      { id: 'D8', name: 'D8', label: '8', type: 'digital', relX: 126, relY: 10 },
      { id: 'D7', name: 'D7', label: '7', type: 'digital', relX: 144, relY: 10 },
      { id: 'D6', name: 'D6', label: '~6', type: 'pwm', relX: 156, relY: 10 },
      { id: 'D5', name: 'D5', label: '~5', type: 'pwm', relX: 168, relY: 10 },
      { id: 'D4', name: 'D4', label: '4', type: 'digital', relX: 180, relY: 10 },
      { id: 'D3', name: 'D3', label: '~3', type: 'pwm', relX: 192, relY: 10 },
      { id: 'D2', name: 'D2', label: '2', type: 'digital', relX: 204, relY: 10 },
      { id: 'D1', name: 'TX', label: 'TX (1)', type: 'digital', relX: 216, relY: 10 },
      { id: 'D0', name: 'RX', label: 'RX (0)', type: 'digital', relX: 228, relY: 10 },

      // Bottom header (Power & Analog)
      { id: 'RESET', name: 'RESET', label: 'RST', type: 'passive', relX: 66, relY: 150 },
      { id: '3V3', name: '3.3V', label: '3.3V', type: 'power', relX: 78, relY: 150, voltage: 3.3 },
      { id: '5V', name: '5V', label: '5V', type: 'power', relX: 90, relY: 150, voltage: 5.0 },
      { id: 'GND_1', name: 'GND', label: 'GND', type: 'ground', relX: 102, relY: 150, voltage: 0 },
      { id: 'GND_2', name: 'GND', label: 'GND', type: 'ground', relX: 114, relY: 150, voltage: 0 },
      { id: 'VIN', name: 'VIN', label: 'VIN', type: 'power', relX: 126, relY: 150 },
      { id: 'A0', name: 'A0', label: 'A0', type: 'analog', relX: 144, relY: 150 },
      { id: 'A1', name: 'A1', label: 'A1', type: 'analog', relX: 156, relY: 150 },
      { id: 'A2', name: 'A2', label: 'A2', type: 'analog', relX: 168, relY: 150 },
      { id: 'A3', name: 'A3', label: 'A3', type: 'analog', relX: 180, relY: 150 },
      { id: 'A4', name: 'A4', label: 'A4 (SDA)', type: 'i2c', relX: 192, relY: 150 },
      { id: 'A5', name: 'A5', label: 'A5 (SCL)', type: 'i2c', relX: 204, relY: 150 },
    ],
  },

  'arduino-nano': {
    type: 'arduino-nano',
    name: 'Arduino Nano (ATmega328P)',
    category: 'microcontrollers',
    description: 'Breadboard-friendly 8-bit MCU with 14 digital pins (6 PWM) and 8 analog inputs (A0-A7).',
    width: 175,
    height: 72,
    defaultProperties: {
      board: 'Arduino Nano',
      clockMhz: 16,
      voltage: 5.0,
    },
    icon: 'Cpu',
    pins: [
      // Top row (Left to Right)
      { id: 'D13', name: 'D13', label: 'D13', type: 'digital', relX: 14, relY: 8, description: 'Built-in LED' },
      { id: '3V3', name: '3V3', label: '3V3', type: 'power', relX: 25, relY: 8, voltage: 3.3 },
      { id: 'REF', name: 'REF', label: 'REF', type: 'passive', relX: 36, relY: 8 },
      { id: 'A0', name: 'A0', label: 'A0', type: 'analog', relX: 47, relY: 8 },
      { id: 'A1', name: 'A1', label: 'A1', type: 'analog', relX: 58, relY: 8 },
      { id: 'A2', name: 'A2', label: 'A2', type: 'analog', relX: 69, relY: 8 },
      { id: 'A3', name: 'A3', label: 'A3', type: 'analog', relX: 80, relY: 8 },
      { id: 'A4', name: 'A4 (SDA)', label: 'A4', type: 'i2c', relX: 91, relY: 8 },
      { id: 'A5', name: 'A5 (SCL)', label: 'A5', type: 'i2c', relX: 102, relY: 8 },
      { id: 'A6', name: 'A6', label: 'A6', type: 'analog', relX: 113, relY: 8 },
      { id: 'A7', name: 'A7', label: 'A7', type: 'analog', relX: 124, relY: 8 },
      { id: '5V', name: '5V', label: '5V', type: 'power', relX: 135, relY: 8, voltage: 5.0 },
      { id: 'RST_TOP', name: 'RST', label: 'RST', type: 'passive', relX: 146, relY: 8 },
      { id: 'GND_TOP', name: 'GND', label: 'GND', type: 'ground', relX: 157, relY: 8, voltage: 0 },
      { id: 'VIN', name: 'VIN', label: 'VIN', type: 'power', relX: 168, relY: 8 },

      // Bottom row (Left to Right)
      { id: 'D12', name: 'D12', label: 'D12', type: 'digital', relX: 14, relY: 64 },
      { id: 'D11', name: 'D11 (PWM)', label: '~11', type: 'pwm', relX: 25, relY: 64 },
      { id: 'D10', name: 'D10 (PWM)', label: '~10', type: 'pwm', relX: 36, relY: 64 },
      { id: 'D9', name: 'D9 (PWM)', label: '~9', type: 'pwm', relX: 47, relY: 64 },
      { id: 'D8', name: 'D8', label: 'D8', type: 'digital', relX: 58, relY: 64 },
      { id: 'D7', name: 'D7', label: 'D7', type: 'digital', relX: 69, relY: 64 },
      { id: 'D6', name: 'D6 (PWM)', label: '~6', type: 'pwm', relX: 80, relY: 64 },
      { id: 'D5', name: 'D5 (PWM)', label: '~5', type: 'pwm', relX: 91, relY: 64 },
      { id: 'D4', name: 'D4', label: 'D4', type: 'digital', relX: 102, relY: 64 },
      { id: 'D3', name: 'D3 (PWM)', label: '~3', type: 'pwm', relX: 113, relY: 64 },
      { id: 'D2', name: 'D2', label: 'D2', type: 'digital', relX: 124, relY: 64 },
      { id: 'GND_BOT', name: 'GND', label: 'GND', type: 'ground', relX: 135, relY: 64, voltage: 0 },
      { id: 'RST_BOT', name: 'RST', label: 'RST', type: 'passive', relX: 146, relY: 64 },
      { id: 'D0', name: 'RX0', label: 'RX0', type: 'digital', relX: 157, relY: 64 },
      { id: 'D1', name: 'TX1', label: 'TX1', type: 'digital', relX: 168, relY: 64 },
    ],
  },

  'arduino-mega': {
    type: 'arduino-mega',
    name: 'Arduino Mega 2560 R3',
    category: 'microcontrollers',
    description: 'ATmega2560 high-capacity MCU with 54 digital IO pins (15 PWM), 16 analog inputs, and 4 hardware serial ports.',
    width: 250,
    height: 160,
    defaultProperties: {
      board: 'Arduino Mega 2560',
      clockMhz: 16,
      voltage: 5.0,
    },
    icon: 'Cpu',
    pins: [
      { id: 'AREF', name: 'AREF', label: 'AREF', type: 'passive', relX: 42, relY: 10 },
      { id: 'GND_TOP', name: 'GND', label: 'GND', type: 'ground', relX: 54, relY: 10, voltage: 0 },
      { id: 'D13', name: 'D13', label: '13', type: 'digital', relX: 66, relY: 10 },
      { id: 'D12', name: 'D12', label: '12', type: 'digital', relX: 78, relY: 10 },
      { id: 'D11', name: 'D11', label: '~11', type: 'pwm', relX: 90, relY: 10 },
      { id: 'D10', name: 'D10', label: '~10', type: 'pwm', relX: 102, relY: 10 },
      { id: 'D9', name: 'D9', label: '~9', type: 'pwm', relX: 114, relY: 10 },
      { id: 'D8', name: 'D8', label: '8', type: 'digital', relX: 126, relY: 10 },
      { id: 'D7', name: 'D7', label: '7', type: 'digital', relX: 144, relY: 10 },
      { id: 'D6', name: 'D6', label: '~6', type: 'pwm', relX: 156, relY: 10 },
      { id: 'D5', name: 'D5', label: '~5', type: 'pwm', relX: 168, relY: 10 },
      { id: 'D4', name: 'D4', label: '4', type: 'digital', relX: 180, relY: 10 },
      { id: 'D3', name: 'D3', label: '~3', type: 'pwm', relX: 192, relY: 10 },
      { id: 'D2', name: 'D2', label: '2', type: 'digital', relX: 204, relY: 10 },
      { id: 'D20', name: 'SDA (D20)', label: 'SDA', type: 'i2c', relX: 220, relY: 10 },
      { id: 'D21', name: 'SCL (D21)', label: 'SCL', type: 'i2c', relX: 236, relY: 10 },
      { id: '5V', name: '5V', label: '5V', type: 'power', relX: 90, relY: 150, voltage: 5.0 },
      { id: 'GND_BOT', name: 'GND', label: 'GND', type: 'ground', relX: 102, relY: 150, voltage: 0 },
      { id: 'VIN', name: 'VIN', label: 'VIN', type: 'power', relX: 126, relY: 150 },
      { id: 'A0', name: 'A0', label: 'A0', type: 'analog', relX: 144, relY: 150 },
      { id: 'A1', name: 'A1', label: 'A1', type: 'analog', relX: 156, relY: 150 },
      { id: 'A2', name: 'A2', label: 'A2', type: 'analog', relX: 168, relY: 150 },
      { id: 'A3', name: 'A3', label: 'A3', type: 'analog', relX: 180, relY: 150 },
      { id: 'A4', name: 'A4', label: 'A4', type: 'analog', relX: 192, relY: 150 },
      { id: 'A5', name: 'A5', label: 'A5', type: 'analog', relX: 204, relY: 150 },
    ],
  },

  'esp32-c3': {
    type: 'esp32-c3',
    name: 'ESP32-C3 SuperMini (RISC-V)',
    category: 'microcontrollers',
    description: 'Ultra-compact single-core 32-bit RISC-V @ 160MHz with Wi-Fi 4 & BLE 5.0 in a stamp footprint.',
    width: 140,
    height: 85,
    defaultProperties: {
      board: 'ESP32-C3 SuperMini',
      voltage: 3.3,
      wifiSimulated: true,
    },
    icon: 'Radio',
    pins: [
      { id: '3V3', name: '3V3', label: '3V3', type: 'power', relX: 10, relY: 14, voltage: 3.3 },
      { id: 'GND', name: 'GND', label: 'GND', type: 'ground', relX: 10, relY: 28, voltage: 0 },
      { id: 'GPIO0', name: 'GPIO0 (ADC1)', label: 'G0', type: 'analog', relX: 10, relY: 42 },
      { id: 'GPIO1', name: 'GPIO1 (ADC2)', label: 'G1', type: 'analog', relX: 10, relY: 56 },
      { id: 'GPIO2', name: 'GPIO2 (ADC3)', label: 'G2', type: 'analog', relX: 10, relY: 70 },
      { id: '5V', name: '5V (VBUS)', label: '5V', type: 'power', relX: 130, relY: 14, voltage: 5.0 },
      { id: 'GPIO8', name: 'GPIO8 (SDA/LED)', label: 'G8', type: 'i2c', relX: 130, relY: 28 },
      { id: 'GPIO9', name: 'GPIO9 (SCL/BOOT)', label: 'G9', type: 'i2c', relX: 130, relY: 42 },
      { id: 'GPIO10', name: 'GPIO10', label: 'G10', type: 'digital', relX: 130, relY: 56 },
      { id: 'GPIO20', name: 'GPIO20 (RX)', label: 'RX', type: 'digital', relX: 130, relY: 70 },
    ],
  },

  'esp32-cam': {
    type: 'esp32-cam',
    name: 'ESP32-CAM AI Vision Board',
    category: 'microcontrollers',
    description: 'ESP32-S AI camera development board with 2MP OV2640 sensor, bright flash LED, and MicroSD socket.',
    width: 170,
    height: 120,
    defaultProperties: {
      board: 'ESP32-CAM',
      voltage: 5.0,
      flashOn: false,
    },
    icon: 'Radio',
    pins: [
      { id: '5V', name: '5V IN', label: '5V', type: 'power', relX: 10, relY: 18, voltage: 5.0 },
      { id: 'GND_1', name: 'GND', label: 'GND', type: 'ground', relX: 10, relY: 34, voltage: 0 },
      { id: 'GPIO12', name: 'GPIO12', label: 'G12', type: 'digital', relX: 10, relY: 50 },
      { id: 'GPIO13', name: 'GPIO13', label: 'G13', type: 'digital', relX: 10, relY: 66 },
      { id: 'GPIO15', name: 'GPIO15', label: 'G15', type: 'digital', relX: 10, relY: 82 },
      { id: 'GPIO14', name: 'GPIO14', label: 'G14', type: 'digital', relX: 10, relY: 98 },
      { id: '3V3', name: '3V3 OUT', label: '3V3', type: 'power', relX: 160, relY: 18, voltage: 3.3 },
      { id: 'GND_2', name: 'GND', label: 'GND', type: 'ground', relX: 160, relY: 34, voltage: 0 },
      { id: 'GPIO4', name: 'GPIO4 (Flash LED)', label: 'G4', type: 'digital', relX: 160, relY: 50 },
      { id: 'GPIO2', name: 'GPIO2', label: 'G2', type: 'digital', relX: 160, relY: 66 },
      { id: 'U0R', name: 'U0RXD', label: 'RX', type: 'digital', relX: 160, relY: 82 },
      { id: 'U0T', name: 'U0TXD', label: 'TX', type: 'digital', relX: 160, relY: 98 },
    ],
  },

  'esp32': {
    type: 'esp32',
    name: 'ESP32 NodeMCU DevKit',
    category: 'microcontrollers',
    description: 'Dual-core 240MHz Xtensa LX6, built-in WiFi & Bluetooth BLE, 3.3V logic, capacitive touch & ADC.',
    width: 200,
    height: 110,
    defaultProperties: {
      board: 'ESP32 Dev Module',
      voltage: 3.3,
      wifiSimulated: true,
    },
    icon: 'Radio',
    pins: [
      // Left side pins
      { id: '3V3', name: '3V3', label: '3V3', type: 'power', relX: 10, relY: 18, voltage: 3.3 },
      { id: 'EN', name: 'EN', label: 'EN', type: 'passive', relX: 10, relY: 28 },
      { id: 'GPIO36', name: 'VP/36', label: 'G36 (VP)', type: 'analog', relX: 10, relY: 38 },
      { id: 'GPIO39', name: 'VN/39', label: 'G39 (VN)', type: 'analog', relX: 10, relY: 48 },
      { id: 'GPIO34', name: 'G34', label: 'G34', type: 'analog', relX: 10, relY: 58 },
      { id: 'GPIO35', name: 'G35', label: 'G35', type: 'analog', relX: 10, relY: 68 },
      { id: 'GPIO32', name: 'G32', label: 'G32', type: 'digital', relX: 10, relY: 78 },
      { id: 'GPIO33', name: 'G33', label: 'G33', type: 'digital', relX: 10, relY: 88 },
      { id: 'GPIO25', name: 'G25', label: 'G25 (DAC1)', type: 'analog', relX: 10, relY: 98 },
      { id: 'GND_L', name: 'GND', label: 'GND', type: 'ground', relX: 10, relY: 108, voltage: 0 },

      // Right side pins
      { id: 'VIN', name: 'VIN', label: 'VIN (5V)', type: 'power', relX: 190, relY: 18, voltage: 5.0 },
      { id: 'GND_R', name: 'GND', label: 'GND', type: 'ground', relX: 190, relY: 28, voltage: 0 },
      { id: 'GPIO13', name: 'G13', label: 'G13', type: 'digital', relX: 190, relY: 38 },
      { id: 'GPIO12', name: 'G12', label: 'G12', type: 'digital', relX: 190, relY: 48 },
      { id: 'GPIO14', name: 'G14', label: 'G14', type: 'digital', relX: 190, relY: 58 },
      { id: 'GPIO27', name: 'G27', label: 'G27', type: 'digital', relX: 190, relY: 68 },
      { id: 'GPIO26', name: 'G26', label: 'G26', type: 'digital', relX: 190, relY: 78 },
      { id: 'GPIO2', name: 'G2', label: 'G2 (LED)', type: 'digital', relX: 190, relY: 88, description: 'Built-in Blue LED' },
      { id: 'GPIO4', name: 'G4', label: 'G4', type: 'digital', relX: 190, relY: 98 },
      { id: 'GPIO21', name: 'G21', label: 'G21 (SDA)', type: 'i2c', relX: 190, relY: 108 },
      { id: 'GPIO22', name: 'G22', label: 'G22 (SCL)', type: 'i2c', relX: 190, relY: 118 },
    ],
  },

  'pico': {
    type: 'pico',
    name: 'Raspberry Pi Pico',
    category: 'microcontrollers',
    description: 'RP2040 Dual ARM Cortex-M0+, 3.3V logic, 26 GPIO pins with 3 analog ADC inputs.',
    width: 180,
    height: 90,
    defaultProperties: { board: 'Raspberry Pi Pico', voltage: 3.3 },
    icon: 'Cpu',
    pins: [
      { id: 'GP0', name: 'GP0', label: 'GP0', type: 'digital', relX: 8, relY: 14 },
      { id: 'GP1', name: 'GP1', label: 'GP1', type: 'digital', relX: 8, relY: 26 },
      { id: 'GND_1', name: 'GND', label: 'GND', type: 'ground', relX: 8, relY: 38, voltage: 0 },
      { id: 'GP2', name: 'GP2', label: 'GP2', type: 'digital', relX: 8, relY: 50 },
      { id: 'GP3', name: 'GP3', label: 'GP3', type: 'digital', relX: 8, relY: 62 },
      { id: 'GP4', name: 'GP4', label: 'GP4', type: 'i2c', relX: 8, relY: 74 },
      { id: 'GP5', name: 'GP5', label: 'GP5', type: 'i2c', relX: 8, relY: 86 },
      { id: '3V3', name: '3V3', label: '3V3 OUT', type: 'power', relX: 172, relY: 14, voltage: 3.3 },
      { id: 'GND_2', name: 'GND', label: 'GND', type: 'ground', relX: 172, relY: 26, voltage: 0 },
      { id: 'ADC0', name: 'GP26', label: 'ADC0', type: 'analog', relX: 172, relY: 50 },
      { id: 'ADC1', name: 'GP27', label: 'ADC1', type: 'analog', relX: 172, relY: 62 },
      { id: 'ADC2', name: 'GP28', label: 'ADC2', type: 'analog', relX: 172, relY: 74 },
    ],
  },

  'attiny85': {
    type: 'attiny85',
    name: 'ATtiny85 MCU (DIP-8)',
    category: 'microcontrollers',
    description: 'Ultra-compact 8-pin 8-bit AVR microcontroller with 8KB flash and 5 IO pins.',
    width: 90,
    height: 70,
    defaultProperties: { voltage: 5.0 },
    icon: 'Cpu',
    pins: [
      { id: 'PB5', name: 'PB5 (RST)', label: 'PB5/RST', type: 'passive', relX: 8, relY: 14 },
      { id: 'PB3', name: 'PB3', label: 'PB3 (A3)', type: 'analog', relX: 8, relY: 28 },
      { id: 'PB4', name: 'PB4', label: 'PB4 (A2)', type: 'analog', relX: 8, relY: 42 },
      { id: 'GND', name: 'GND', label: 'GND', type: 'ground', relX: 8, relY: 56, voltage: 0 },
      { id: 'VCC', name: 'VCC', label: 'VCC', type: 'power', relX: 82, relY: 14, voltage: 5.0 },
      { id: 'PB2', name: 'PB2', label: 'PB2 (SCL)', type: 'i2c', relX: 82, relY: 28 },
      { id: 'PB1', name: 'PB1', label: 'PB1 (PWM)', type: 'pwm', relX: 82, relY: 42 },
      { id: 'PB0', name: 'PB0', label: 'PB0 (SDA)', type: 'i2c', relX: 82, relY: 56 },
    ],
  },

  'breadboard': {
    type: 'breadboard',
    name: 'Half-Size Breadboard',
    category: 'passives',
    description: '400 tie-point solderless breadboard with power rails for rapid prototyping.',
    width: 320,
    height: 180,
    defaultProperties: {},
    icon: 'Grid',
    pins: [
      { id: 'rail_pos_top', name: '+ Power Top', label: '+ (Top)', type: 'power', relX: 40, relY: 14 },
      { id: 'rail_neg_top', name: '- GND Top', label: '- (Top)', type: 'ground', relX: 40, relY: 28 },
      { id: 'rail_pos_bot', name: '+ Power Bot', label: '+ (Bot)', type: 'power', relX: 40, relY: 152 },
      { id: 'rail_neg_bot', name: '- GND Bot', label: '- (Bot)', type: 'ground', relX: 40, relY: 166 },
      { id: 'col_1_top', name: 'Pin 1A', label: '1A', type: 'passive', relX: 50, relY: 55 },
      { id: 'col_5_top', name: 'Pin 5A', label: '5A', type: 'passive', relX: 90, relY: 55 },
      { id: 'col_10_top', name: 'Pin 10A', label: '10A', type: 'passive', relX: 140, relY: 55 },
      { id: 'col_15_top', name: 'Pin 15A', label: '15A', type: 'passive', relX: 190, relY: 55 },
      { id: 'col_20_top', name: 'Pin 20A', label: '20A', type: 'passive', relX: 240, relY: 55 },
      { id: 'col_25_top', name: 'Pin 25A', label: '25A', type: 'passive', relX: 290, relY: 55 },
      { id: 'col_1_bot', name: 'Pin 1F', label: '1F', type: 'passive', relX: 50, relY: 125 },
      { id: 'col_5_bot', name: 'Pin 5F', label: '5F', type: 'passive', relX: 90, relY: 125 },
      { id: 'col_10_bot', name: 'Pin 10F', label: '10F', type: 'passive', relX: 140, relY: 125 },
      { id: 'col_15_bot', name: 'Pin 15F', label: '15F', type: 'passive', relX: 190, relY: 125 },
      { id: 'col_20_bot', name: 'Pin 20F', label: '20F', type: 'passive', relX: 240, relY: 125 },
      { id: 'col_25_bot', name: 'Pin 25F', label: '25F', type: 'passive', relX: 290, relY: 125 },
    ],
  },

  'led': {
    type: 'led',
    name: '5mm LED',
    category: 'actuators',
    description: 'Standard 5mm through-hole LED with forward voltage drop (~2.0V) and brightness simulation.',
    width: 60,
    height: 70,
    defaultProperties: {
      color: 'red', // red, green, blue, yellow, orange, white
      forwardVoltage: 2.0,
      maxCurrentMa: 25,
    },
    icon: 'Lightbulb',
    pins: [
      { id: 'anode', name: 'Anode (+)', label: 'Anode (+)', type: 'passive', relX: 20, relY: 60, description: 'Longer leg (+) connect to signal or resistor' },
      { id: 'cathode', name: 'Cathode (-)', label: 'Cathode (-)', type: 'passive', relX: 40, relY: 60, description: 'Shorter leg (-) connect to GND' },
    ],
  },

  'rgb-led': {
    type: 'rgb-led',
    name: 'RGB LED (Common Cathode)',
    category: 'actuators',
    description: 'Four-pin RGB LED capable of full spectrum color mixing using PWM signals.',
    width: 80,
    height: 75,
    defaultProperties: {
      type: 'common-cathode',
    },
    icon: 'Sun',
    pins: [
      { id: 'red', name: 'Red', label: 'R', type: 'passive', relX: 15, relY: 65 },
      { id: 'cathode', name: 'Cathode (GND)', label: 'GND', type: 'ground', relX: 32, relY: 65, voltage: 0 },
      { id: 'green', name: 'Green', label: 'G', type: 'passive', relX: 49, relY: 65 },
      { id: 'blue', name: 'Blue', label: 'B', type: 'passive', relX: 65, relY: 65 },
    ],
  },

  'neopixel-ring': {
    type: 'neopixel-ring',
    name: 'NeoPixel 8-LED Ring',
    category: 'actuators',
    description: 'Individually addressable WS2812B RGB LED ring with integrated driver ICs.',
    width: 100,
    height: 100,
    defaultProperties: {
      numLeds: 8,
      brightness: 100,
    },
    icon: 'CircleDot',
    pins: [
      { id: 'vcc', name: 'VCC (+5V)', label: 'VCC', type: 'power', relX: 20, relY: 90, voltage: 5.0 },
      { id: 'gnd', name: 'GND', label: 'GND', type: 'ground', relX: 40, relY: 90, voltage: 0 },
      { id: 'din', name: 'Data IN (DI)', label: 'DIN', type: 'digital', relX: 60, relY: 90 },
      { id: 'dout', name: 'Data OUT (DO)', label: 'DOUT', type: 'digital', relX: 80, relY: 90 },
    ],
  },

  'resistor': {
    type: 'resistor',
    name: 'Resistor',
    category: 'passives',
    description: 'Fixed carbon-film resistor with 4-band color code rendering (220Ω, 330Ω, 1kΩ, 10kΩ).',
    width: 70,
    height: 35,
    defaultProperties: {
      value: '220',
      resistance: 220, // in Ohms
      powerWatts: 0.25,
    },
    icon: 'Divide',
    pins: [
      { id: 'pin1', name: 'Terminal 1', label: '1', type: 'passive', relX: 6, relY: 17 },
      { id: 'pin2', name: 'Terminal 2', label: '2', type: 'passive', relX: 64, relY: 17 },
    ],
  },

  'capacitor': {
    type: 'capacitor',
    name: 'Capacitor',
    category: 'passives',
    description: 'Decoupling ceramic or electrolytic capacitor for filtering and timing.',
    width: 50,
    height: 50,
    defaultProperties: {
      value: '100nF',
      capacitanceUf: 0.1,
    },
    icon: 'Sliders',
    pins: [
      { id: 'pin1', name: 'Pin 1 (+)', label: '+', type: 'passive', relX: 16, relY: 42 },
      { id: 'pin2', name: 'Pin 2 (-)', label: '-', type: 'passive', relX: 34, relY: 42 },
    ],
  },

  'potentiometer': {
    type: 'potentiometer',
    name: '10kΩ Rotary Potentiometer',
    category: 'sensors',
    description: 'Variable rotary voltage divider with interactive wiper dial (0V - 5V output).',
    width: 75,
    height: 80,
    defaultProperties: {
      resistance: 10000,
      valuePct: 50, // 0 to 100%
    },
    icon: 'Gauge',
    pins: [
      { id: 'vcc', name: 'Terminal 1 (VCC)', label: 'VCC', type: 'power', relX: 15, relY: 70 },
      { id: 'wiper', name: 'Wiper Output', label: 'WIPER', type: 'analog', relX: 37, relY: 70 },
      { id: 'gnd', name: 'Terminal 2 (GND)', label: 'GND', type: 'ground', relX: 60, relY: 70 },
    ],
  },

  'photoresistor': {
    type: 'photoresistor',
    name: 'LDR Photoresistor',
    category: 'sensors',
    description: 'Light-dependent resistor varying from 1kΩ (bright sunlight) to 500kΩ (pitch dark).',
    width: 60,
    height: 60,
    defaultProperties: {
      lightLux: 500, // 0 to 1000
    },
    icon: 'SunDim',
    pins: [
      { id: 'pin1', name: 'Terminal 1', label: '1', type: 'passive', relX: 18, relY: 52 },
      { id: 'pin2', name: 'Terminal 2', label: '2', type: 'passive', relX: 42, relY: 52 },
    ],
  },

  'pushbutton': {
    type: 'pushbutton',
    name: 'Tactile Pushbutton',
    category: 'sensors',
    description: 'Momentary 4-pin tactile pushbutton with click-to-press simulation.',
    width: 65,
    height: 65,
    defaultProperties: {
      isPressed: false,
    },
    icon: 'MousePointerClick',
    pins: [
      { id: 'pin1', name: 'Terminal 1a', label: '1a', type: 'passive', relX: 12, relY: 18 },
      { id: 'pin2', name: 'Terminal 1b', label: '1b', type: 'passive', relX: 12, relY: 48 },
      { id: 'pin3', name: 'Terminal 2a', label: '2a', type: 'passive', relX: 53, relY: 18 },
      { id: 'pin4', name: 'Terminal 2b', label: '2b', type: 'passive', relX: 53, relY: 48 },
    ],
  },

  'switch': {
    type: 'switch',
    name: 'SPDT Slide Switch',
    category: 'sensors',
    description: 'Single-Pole Double-Throw slide toggle switch.',
    width: 65,
    height: 45,
    defaultProperties: {
      position: 'left', // 'left' | 'right'
    },
    icon: 'ToggleLeft',
    pins: [
      { id: 'pin1', name: 'Terminal 1', label: '1', type: 'passive', relX: 14, relY: 38 },
      { id: 'com', name: 'Common (COM)', label: 'COM', type: 'passive', relX: 32, relY: 38 },
      { id: 'pin2', name: 'Terminal 2', label: '2', type: 'passive', relX: 50, relY: 38 },
    ],
  },

  'servo': {
    type: 'servo',
    name: 'SG90 Micro Servo 90°/180°',
    category: 'actuators',
    description: 'Micro servo motor with position control (0° to 180°) animated via PWM pulses (1ms-2ms).',
    width: 100,
    height: 90,
    defaultProperties: {
      angleDeg: 90,
      minAngle: 0,
      maxAngle: 180,
    },
    icon: 'RotateCw',
    pins: [
      { id: 'gnd', name: 'GND (Brown)', label: 'GND', type: 'ground', relX: 25, relY: 82, voltage: 0 },
      { id: 'vcc', name: 'VCC 5V (Red)', label: 'VCC', type: 'power', relX: 50, relY: 82, voltage: 5.0 },
      { id: 'signal', name: 'PWM Signal (Orange)', label: 'SIG', type: 'pwm', relX: 75, relY: 82 },
    ],
  },

  'buzzer': {
    type: 'buzzer',
    name: 'Piezo Buzzer (Active / Passive)',
    category: 'actuators',
    description: 'Piezoelectric audio sounder with real-time Web Audio API tone synthesis matching tone() freq.',
    width: 70,
    height: 70,
    defaultProperties: {
      type: 'passive',
      freq: 440,
    },
    icon: 'Volume2',
    pins: [
      { id: 'positive', name: 'Positive (+)', label: '+', type: 'passive', relX: 22, relY: 60 },
      { id: 'negative', name: 'Negative (-)', label: '-', type: 'ground', relX: 48, relY: 60, voltage: 0 },
    ],
  },

  'relay': {
    type: 'relay',
    name: '5V SPDT Relay Module',
    category: 'actuators',
    description: 'Optocoupler isolated relay module for switching high power loads with NO/NC contacts.',
    width: 110,
    height: 80,
    defaultProperties: {
      isEnergized: false,
    },
    icon: 'Power',
    pins: [
      { id: 'vcc', name: 'VCC (+5V)', label: 'VCC', type: 'power', relX: 14, relY: 20, voltage: 5.0 },
      { id: 'gnd', name: 'GND', label: 'GND', type: 'ground', relX: 14, relY: 40, voltage: 0 },
      { id: 'in', name: 'Signal IN', label: 'IN', type: 'digital', relX: 14, relY: 60 },
      { id: 'no', name: 'Normally Open', label: 'NO', type: 'passive', relX: 96, relY: 20 },
      { id: 'com', name: 'Common', label: 'COM', type: 'passive', relX: 96, relY: 40 },
      { id: 'nc', name: 'Normally Closed', label: 'NC', type: 'passive', relX: 96, relY: 60 },
    ],
  },

  'oled-ssd1306': {
    type: 'oled-ssd1306',
    name: '0.96" OLED Display (SSD1306 I2C)',
    category: 'displays',
    description: '128x64 pixel monochrome OLED display rendering dynamic text, lines, graphics, and sensor gauges.',
    width: 120,
    height: 100,
    defaultProperties: {
      i2cAddress: '0x3C',
      title: 'SSD1306',
    },
    icon: 'Tv',
    pins: [
      { id: 'gnd', name: 'GND', label: 'GND', type: 'ground', relX: 24, relY: 10, voltage: 0 },
      { id: 'vcc', name: 'VCC (3.3V/5V)', label: 'VCC', type: 'power', relX: 48, relY: 10, voltage: 5.0 },
      { id: 'scl', name: 'SCL (Clock)', label: 'SCL', type: 'i2c', relX: 72, relY: 10 },
      { id: 'sda', name: 'SDA (Data)', label: 'SDA', type: 'i2c', relX: 96, relY: 10 },
    ],
  },

  'lcd1602': {
    type: 'lcd1602',
    name: '16x2 Character LCD (I2C)',
    category: 'displays',
    description: 'Alphanumeric display with HD44780 controller and PCF8574 I2C backpack interface.',
    width: 170,
    height: 80,
    defaultProperties: {
      i2cAddress: '0x27',
      line1: 'Tinkered AI',
      line2: 'Ready!',
    },
    icon: 'FileText',
    pins: [
      { id: 'gnd', name: 'GND', label: 'GND', type: 'ground', relX: 14, relY: 18, voltage: 0 },
      { id: 'vcc', name: 'VCC 5V', label: 'VCC', type: 'power', relX: 14, relY: 34, voltage: 5.0 },
      { id: 'sda', name: 'SDA', label: 'SDA', type: 'i2c', relX: 14, relY: 50 },
      { id: 'scl', name: 'SCL', label: 'SCL', type: 'i2c', relX: 14, relY: 66 },
    ],
  },

  'ultrasonic': {
    type: 'ultrasonic',
    name: 'HC-SR04 Ultrasonic Distance Sensor',
    category: 'sensors',
    description: 'Sonar sensor measuring distance (2cm - 400cm) with interactive target distance slider.',
    width: 120,
    height: 75,
    defaultProperties: {
      distanceCm: 35, // 2 to 400 cm
    },
    icon: 'RadioTower',
    pins: [
      { id: 'vcc', name: 'VCC (+5V)', label: 'VCC', type: 'power', relX: 28, relY: 68, voltage: 5.0 },
      { id: 'trig', name: 'Trig Pulse', label: 'TRIG', type: 'digital', relX: 49, relY: 68 },
      { id: 'echo', name: 'Echo Response', label: 'ECHO', type: 'digital', relX: 71, relY: 68 },
      { id: 'gnd', name: 'GND', label: 'GND', type: 'ground', relX: 92, relY: 68, voltage: 0 },
    ],
  },

  'dht22': {
    type: 'dht22',
    name: 'DHT22 Temp & Humidity Sensor',
    category: 'sensors',
    description: 'Digital sensor measuring Temperature (-40°C to +80°C) and Relative Humidity (0-100%).',
    width: 70,
    height: 90,
    defaultProperties: {
      temperatureC: 24.5,
      humidityPct: 48,
    },
    icon: 'Thermometer',
    pins: [
      { id: 'vcc', name: 'VCC (3.3V-5V)', label: 'VCC', type: 'power', relX: 16, relY: 82, voltage: 5.0 },
      { id: 'data', name: 'Data Bus', label: 'DATA', type: 'digital', relX: 30, relY: 82 },
      { id: 'nc', name: 'NC (Not Connected)', label: 'NC', type: 'passive', relX: 44, relY: 82 },
      { id: 'gnd', name: 'GND', label: 'GND', type: 'ground', relX: 58, relY: 82, voltage: 0 },
    ],
  },

  'bme280': {
    type: 'bme280',
    name: 'BME280 Temp / Humidity / Pressure (I2C)',
    category: 'sensors',
    description: 'Precision digital atmospheric sensor: Temperature (-40 to 85°C), Humidity (0-100%), and Pressure (300-1100 hPa).',
    width: 75,
    height: 65,
    defaultProperties: {
      temperatureC: 23.8,
      humidityPct: 45,
      pressureHpa: 1013.25,
      i2cAddress: '0x76',
    },
    icon: 'Activity',
    pins: [
      { id: 'vcc', name: 'VIN (3.3V-5V)', label: 'VIN', type: 'power', relX: 12, relY: 56, voltage: 3.3 },
      { id: 'gnd', name: 'GND', label: 'GND', type: 'ground', relX: 27, relY: 56, voltage: 0 },
      { id: 'scl', name: 'SCL (Clock)', label: 'SCL', type: 'i2c', relX: 43, relY: 56 },
      { id: 'sda', name: 'SDA (Data)', label: 'SDA', type: 'i2c', relX: 59, relY: 56 },
    ],
  },

  'joystick': {
    type: 'joystick',
    name: 'Dual-Axis Analog Joystick (KY-023)',
    category: 'sensors',
    description: '2-axis analog thumbstick with X/Y dual potentiometers and integrated momentary push button (SW).',
    width: 95,
    height: 95,
    defaultProperties: {
      xPct: 50,
      yPct: 50,
      isPressed: false,
    },
    icon: 'Sliders',
    pins: [
      { id: 'gnd', name: 'GND', label: 'GND', type: 'ground', relX: 14, relY: 20, voltage: 0 },
      { id: 'vcc', name: '+5V VCC', label: '+5V', type: 'power', relX: 14, relY: 35, voltage: 5.0 },
      { id: 'vrx', name: 'VRX (X-Axis Analog)', label: 'VRX', type: 'analog', relX: 14, relY: 50 },
      { id: 'vry', name: 'VRY (Y-Axis Analog)', label: 'VRY', type: 'analog', relX: 14, relY: 65 },
      { id: 'sw', name: 'SW (Key Switch)', label: 'SW', type: 'digital', relX: 14, relY: 80 },
    ],
  },

  'motor-l298n': {
    type: 'motor-l298n',
    name: 'L298N Dual H-Bridge Motor Driver',
    category: 'actuators',
    description: 'High power dual motor driver module with heatsink for driving 2 DC motors (up to 2A/channel) or 1 stepper motor.',
    width: 155,
    height: 125,
    defaultProperties: {
      motor1Rpm: 0,
      motor2Rpm: 0,
      jumper5V: true,
    },
    icon: 'Cpu',
    pins: [
      // Left terminal: Motor A outputs
      { id: 'out1', name: 'Motor A OUT1', label: 'OUT1', type: 'signal', relX: 12, relY: 45 },
      { id: 'out2', name: 'Motor A OUT2', label: 'OUT2', type: 'signal', relX: 12, relY: 75 },
      // Right terminal: Motor B outputs
      { id: 'out3', name: 'Motor B OUT3', label: 'OUT3', type: 'signal', relX: 143, relY: 45 },
      { id: 'out4', name: 'Motor B OUT4', label: 'OUT4', type: 'signal', relX: 143, relY: 75 },
      // Bottom terminal: Power
      { id: 'vms', name: '+12V / Battery VIN', label: '12V', type: 'power', relX: 25, relY: 114 },
      { id: 'gnd', name: 'GND (Common Ground)', label: 'GND', type: 'ground', relX: 45, relY: 114, voltage: 0 },
      { id: '5v', name: '+5V Logic / Regulator OUT', label: '5V', type: 'power', relX: 65, relY: 114, voltage: 5.0 },
      // Logic Control Header
      { id: 'ena', name: 'ENA (Speed A PWM)', label: 'ENA', type: 'pwm', relX: 85, relY: 114 },
      { id: 'in1', name: 'IN1 (Dir A1)', label: 'IN1', type: 'digital', relX: 97, relY: 114 },
      { id: 'in2', name: 'IN2 (Dir A2)', label: 'IN2', type: 'digital', relX: 109, relY: 114 },
      { id: 'in3', name: 'IN3 (Dir B1)', label: 'IN3', type: 'digital', relX: 121, relY: 114 },
      { id: 'in4', name: 'IN4 (Dir B2)', label: 'IN4', type: 'digital', relX: 133, relY: 114 },
      { id: 'enb', name: 'ENB (Speed B PWM)', label: 'ENB', type: 'pwm', relX: 145, relY: 114 },
    ],
  },

  'dc-motor': {
    type: 'dc-motor',
    name: 'TT DC Gearbox Motor (Yellow 3-6V)',
    category: 'actuators',
    description: '1:48 gear ratio DC motor with visual spinning wheel tachometer and bi-directional rotation.',
    width: 120,
    height: 80,
    defaultProperties: {
      rpm: 0,
      targetRpm: 160,
      voltage: 6.0,
    },
    icon: 'RotateCw',
    pins: [
      { id: 'pos', name: 'Terminal + (Red)', label: '+', type: 'passive', relX: 20, relY: 65 },
      { id: 'neg', name: 'Terminal - (Black)', label: '-', type: 'ground', relX: 45, relY: 65, voltage: 0 },
    ],
  },

  'rgb-matrix-8x8': {
    type: 'rgb-matrix-8x8',
    name: '8x8 WS2812B RGB LED Matrix (64 LEDs)',
    category: 'displays',
    description: '64 individually addressable RGB LEDs in an 8x8 matrix display with color graphics animation.',
    width: 130,
    height: 130,
    defaultProperties: {
      brightness: 75,
      pixelColors: [],
    },
    icon: 'Grid',
    pins: [
      { id: '5v', name: '5V VCC Power', label: '5V', type: 'power', relX: 14, relY: 35, voltage: 5.0 },
      { id: 'din', name: 'DIN (Data Input)', label: 'DIN', type: 'digital', relX: 14, relY: 65 },
      { id: 'gnd', name: 'GND', label: 'GND', type: 'ground', relX: 14, relY: 95, voltage: 0 },
      { id: 'dout', name: 'DOUT (Cascade Out)', label: 'DOUT', type: 'digital', relX: 116, relY: 65 },
    ],
  },

  'battery-18650-2s': {
    type: 'battery-18650-2s',
    name: '7.4V 2S 18650 Li-ion Battery Pack',
    category: 'power',
    description: 'Rechargeable 7.4V (8.4V max) 2600mAh dual 18650 battery pack for motor drivers, robots, and IoT nodes.',
    width: 110,
    height: 75,
    defaultProperties: {
      voltage: 7.4,
      capacityMah: 2600,
    },
    icon: 'Battery',
    pins: [
      { id: 'positive', name: 'Positive (+7.4V Red)', label: '+7.4V', type: 'power', relX: 95, relY: 22, voltage: 7.4 },
      { id: 'negative', name: 'Negative (GND Black)', label: 'GND', type: 'ground', relX: 95, relY: 52, voltage: 0 },
    ],
  },

  'pir': {
    type: 'pir',
    name: 'PIR Motion Detector (HC-SR501)',
    category: 'sensors',
    description: 'Pyroelectric infrared motion detector with adjustable delay and interactive trigger toggle.',
    width: 85,
    height: 85,
    defaultProperties: {
      motionDetected: false,
    },
    icon: 'Eye',
    pins: [
      { id: 'gnd', name: 'GND', label: 'GND', type: 'ground', relX: 20, relY: 76, voltage: 0 },
      { id: 'out', name: 'Digital OUT (HIGH on Motion)', label: 'OUT', type: 'digital', relX: 42, relY: 76 },
      { id: 'vcc', name: 'VCC (+5V)', label: 'VCC', type: 'power', relX: 65, relY: 76, voltage: 5.0 },
    ],
  },

  'battery-9v': {
    type: 'battery-9v',
    name: '9V PP3 Alkaline Battery',
    category: 'power',
    description: '9 Volt DC standalone power source for high voltage / motor circuits.',
    width: 70,
    height: 105,
    defaultProperties: {
      voltage: 9.0,
      capacityMah: 550,
    },
    icon: 'BatteryCharging',
    pins: [
      { id: 'positive', name: 'Positive (+9V)', label: '+9V', type: 'power', relX: 24, relY: 10, voltage: 9.0 },
      { id: 'negative', name: 'Negative (GND)', label: 'GND', type: 'ground', relX: 46, relY: 10, voltage: 0 },
    ],
  },

  'battery-aa4': {
    type: 'battery-aa4',
    name: '4x AA Battery Pack (6V)',
    category: 'power',
    description: '4x 1.5V AA battery holder delivering 6.0V DC with high surge current.',
    width: 100,
    height: 75,
    defaultProperties: {
      voltage: 6.0,
    },
    icon: 'Battery',
    pins: [
      { id: 'positive', name: 'Positive (+6V Red)', label: '+6V', type: 'power', relX: 85, relY: 22, voltage: 6.0 },
      { id: 'negative', name: 'Negative (GND Black)', label: 'GND', type: 'ground', relX: 85, relY: 52, voltage: 0 },
    ],
  },

  'usb-power': {
    type: 'usb-power',
    name: '5V USB Power Module',
    category: 'power',
    description: 'Regulated 5V 2A DC supply from USB port.',
    width: 75,
    height: 50,
    defaultProperties: {
      voltage: 5.0,
      maxAmps: 2.0,
    },
    icon: 'Zap',
    pins: [
      { id: 'vcc', name: '+5V VCC', label: '+5V', type: 'power', relX: 62, relY: 16, voltage: 5.0 },
      { id: 'gnd', name: 'GND (0V)', label: 'GND', type: 'ground', relX: 62, relY: 34, voltage: 0 },
    ],
  },

  'transistor-npn': {
    type: 'transistor-npn',
    name: '2N2222 NPN BJT Transistor',
    category: 'passives',
    description: 'NPN bipolar junction transistor for switching relays, motors, and high-current loads.',
    width: 60,
    height: 60,
    defaultProperties: {
      model: '2N2222',
      gainHfe: 100,
    },
    icon: 'Activity',
    pins: [
      { id: 'collector', name: 'Collector (C)', label: 'C', type: 'passive', relX: 15, relY: 50 },
      { id: 'base', name: 'Base (B)', label: 'B', type: 'passive', relX: 30, relY: 50 },
      { id: 'emitter', name: 'Emitter (E)', label: 'E', type: 'ground', relX: 45, relY: 50 },
    ],
  },

  'diode': {
    type: 'diode',
    name: '1N4007 Rectifier Diode',
    category: 'passives',
    description: '1A 1000V general purpose silicon rectifier diode with reverse voltage clamp for flyback protection.',
    width: 65,
    height: 35,
    defaultProperties: {
      forwardDrop: 0.7,
    },
    icon: 'ArrowRight',
    pins: [
      { id: 'anode', name: 'Anode (+)', label: '+', type: 'passive', relX: 8, relY: 17 },
      { id: 'cathode', name: 'Cathode (-)', label: '-', type: 'passive', relX: 57, relY: 17 },
    ],
  },
};
