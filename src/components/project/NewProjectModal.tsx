import React, { useState } from 'react';
import {
  Plus,
  Cpu,
  Zap,
  Grid,
  Lightbulb,
  Tv,
  Check,
  X,
  Sparkles,
  Layers,
} from 'lucide-react';
import { CircuitComponent, Wire, ComponentType } from '../../types/circuit';
import { COMPONENT_CATALOG } from '../catalog/componentDefinitions';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateProject: (project: {
    name: string;
    description: string;
    targetMcu: string;
    components: CircuitComponent[];
    wires: Wire[];
    code: string;
  }) => void;
}

interface McuOption {
  id: string;
  type: ComponentType;
  name: string;
  category: string;
  description: string;
  badge: string;
  codeTemplate: string;
}

const MCU_OPTIONS: McuOption[] = [
  {
    id: 'arduino-uno',
    type: 'arduino-uno',
    name: 'Arduino Uno R3',
    category: 'AVR ATmega328P',
    description: '16MHz 8-bit AVR, 14 Digital I/O (6 PWM), 6 Analog Inputs (A0–A5), 5V Logic',
    badge: 'Beginner Friendly',
    codeTemplate: `// Arduino Uno Firmware Template
void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  Serial.println("Arduino Uno Ready!");
}

void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}
`,
  },
  {
    id: 'esp32',
    type: 'esp32',
    name: 'ESP32 DevKit V1',
    category: 'Xtensa Dual-Core',
    description: '240MHz Dual-Core 32-bit MCU with integrated Wi-Fi 802.11 b/g/n & Bluetooth 4.2',
    badge: 'IoT & Wireless',
    codeTemplate: `// ESP32 DevKit Firmware
#define LED_PIN 2

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  Serial.println("ESP32 IoT Node Initialized");
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  Serial.println("LED ON | Wi-Fi Station Active");
  delay(500);
  digitalWrite(LED_PIN, LOW);
  Serial.println("LED OFF");
  delay(500);
}
`,
  },
  {
    id: 'arduino-nano',
    type: 'arduino-nano',
    name: 'Arduino Nano',
    category: 'AVR ATmega328P',
    description: 'Ultra-compact 30-pin DIP layout designed for breadboard prototyping',
    badge: 'Breadboard Ready',
    codeTemplate: `// Arduino Nano Firmware
void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  Serial.println("Arduino Nano Initialized");
}

void loop() {
  digitalWrite(13, HIGH);
  delay(250);
  digitalWrite(13, LOW);
  delay(250);
}
`,
  },
  {
    id: 'arduino-mega',
    type: 'arduino-mega',
    name: 'Arduino Mega 2560',
    category: 'AVR ATmega2560',
    description: '54 Digital I/O Pins (15 PWM), 16 Analog Inputs, 4 Hardware UARTs',
    badge: 'High I/O Capacity',
    codeTemplate: `// Arduino Mega 2560 Firmware
void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
  Serial.println("Mega 2560 54-Pin Engine Initialized");
}

void loop() {
  digitalWrite(13, !digitalRead(13));
  delay(500);
}
`,
  },
  {
    id: 'esp32-c3',
    type: 'esp32-c3',
    name: 'ESP32-C3 SuperMini',
    category: 'RISC-V 32-bit',
    description: '160MHz Single-Core RISC-V with Wi-Fi 4 & BLE 5.0 in miniature form factor',
    badge: 'Next-Gen RISC-V',
    codeTemplate: `// ESP32-C3 RISC-V Firmware
void setup() {
  Serial.begin(115200);
  pinMode(8, OUTPUT);
  Serial.println("ESP32-C3 RISC-V Core Online");
}

void loop() {
  digitalWrite(8, HIGH);
  delay(800);
  digitalWrite(8, LOW);
  delay(800);
}
`,
  },
  {
    id: 'pico',
    type: 'pico',
    name: 'Raspberry Pi Pico',
    category: 'Dual ARM Cortex-M0+',
    description: '133MHz RP2040 microcontroller with 26 Multi-function GPIOs & PIO state machines',
    badge: 'RP2040 Dual Core',
    codeTemplate: `// Raspberry Pi Pico RP2040 Firmware
const int LED_PIN = 25;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  Serial.println("Raspberry Pi Pico RP2040 Started");
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  delay(500);
  digitalWrite(LED_PIN, LOW);
  delay(500);
}
`,
  },
];

interface StartingPreset {
  id: string;
  title: string;
  description: string;
  icon: any;
}

const STARTING_PRESETS: StartingPreset[] = [
  {
    id: 'mcu-only',
    title: 'Clean MCU Canvas',
    description: 'Selected microcontroller centered with ready-to-run firmware template',
    icon: Cpu,
  },
  {
    id: 'mcu-breadboard',
    title: 'MCU + Breadboard',
    description: 'Microcontroller placed alongside 830-tie-point solderless breadboard with power rails',
    icon: Grid,
  },
  {
    id: 'mcu-led-blink',
    title: 'LED Blink Circuit',
    description: 'Pre-wired LED and 220Ω current-limiting resistor attached to output pin',
    icon: Lightbulb,
  },
  {
    id: 'mcu-oled-sensor',
    title: 'I2C Display & Sensor',
    description: 'Microcontroller connected to 128x64 OLED display and environmental sensor',
    icon: Tv,
  },
  {
    id: 'empty',
    title: 'Completely Blank Canvas',
    description: 'Clean empty canvas with no components pre-populated',
    icon: Layers,
  },
];

export const NewProjectModal: React.FC<NewProjectModalProps> = ({
  isOpen,
  onClose,
  onCreateProject,
}) => {
  const [projectName, setProjectName] = useState('My Circuit Project');
  const [projectDescription, setProjectDescription] = useState('');
  const [selectedMcuId, setSelectedMcuId] = useState('arduino-uno');
  const [selectedPresetId, setSelectedPresetId] = useState('mcu-only');

  if (!isOpen) return null;

  const selectedMcu = MCU_OPTIONS.find((m) => m.id === selectedMcuId) || MCU_OPTIONS[0];

  const handleCreate = () => {
    const trimmedName = projectName.trim() || 'Untitled Circuit';
    const components: CircuitComponent[] = [];
    const wires: Wire[] = [];
    let code = selectedMcu.codeTemplate;

    const mcuDef = COMPONENT_CATALOG[selectedMcu.type];
    const mcuCompId = `mcu_${Date.now()}`;

    if (selectedPresetId !== 'empty' && mcuDef) {
      // 1. Add Selected MCU
      const mcuX = selectedPresetId === 'mcu-breadboard' ? 80 : 260;
      const mcuY = selectedPresetId === 'mcu-breadboard' ? 140 : 180;

      components.push({
        id: mcuCompId,
        type: selectedMcu.type,
        label: selectedMcu.name,
        x: mcuX,
        y: mcuY,
        rotation: 0,
        properties: { ...mcuDef.defaultProperties },
        pins: JSON.parse(JSON.stringify(mcuDef.pins)),
      });

      // 2. Add Preset Accessories
      if (selectedPresetId === 'mcu-breadboard') {
        const bbDef = COMPONENT_CATALOG['breadboard'];
        if (bbDef) {
          const bbId = `bb_${Date.now() + 1}`;
          components.push({
            id: bbId,
            type: 'breadboard',
            label: 'Breadboard',
            x: 360,
            y: 80,
            rotation: 0,
            properties: { ...bbDef.defaultProperties },
            pins: JSON.parse(JSON.stringify(bbDef.pins)),
          });

          // Wire 5V & GND rails if Arduino Uno
          if (selectedMcu.type === 'arduino-uno') {
            wires.push({
              id: `wire_${Date.now() + 2}`,
              fromCompId: mcuCompId,
              fromPinId: '5V',
              toCompId: bbId,
              toPinId: 'top-power-plus-1',
              color: '#ef4444',
            });
            wires.push({
              id: `wire_${Date.now() + 3}`,
              fromCompId: mcuCompId,
              fromPinId: 'GND1',
              toCompId: bbId,
              toPinId: 'top-power-minus-1',
              color: '#1e293b',
            });
          }
        }
      } else if (selectedPresetId === 'mcu-led-blink') {
        const ledDef = COMPONENT_CATALOG['led'];
        const resDef = COMPONENT_CATALOG['resistor'];
        const ledId = `led_${Date.now() + 1}`;
        const resId = `res_${Date.now() + 2}`;

        if (ledDef && resDef) {
          components.push({
            id: resId,
            type: 'resistor',
            label: 'R1 220Ω',
            x: 480,
            y: 200,
            rotation: 0,
            properties: { resistance: 220, unit: 'Ω' },
            pins: JSON.parse(JSON.stringify(resDef.pins)),
          });

          components.push({
            id: ledId,
            type: 'led',
            label: 'LED Red',
            x: 580,
            y: 195,
            rotation: 0,
            properties: { color: '#ef4444', forwardVoltage: 2.0 },
            pins: JSON.parse(JSON.stringify(ledDef.pins)),
          });

          // Wire D13 -> Resistor -> LED Anode -> LED Cathode -> GND
          if (selectedMcu.type === 'arduino-uno' || selectedMcu.type === 'arduino-nano' || selectedMcu.type === 'arduino-mega') {
            wires.push({
              id: `wire_${Date.now() + 4}`,
              fromCompId: mcuCompId,
              fromPinId: 'D13',
              toCompId: resId,
              toPinId: 'pin1',
              color: '#eab308',
            });
            wires.push({
              id: `wire_${Date.now() + 5}`,
              fromCompId: resId,
              fromPinId: 'pin2',
              toCompId: ledId,
              toPinId: 'anode',
              color: '#ef4444',
            });
            wires.push({
              id: `wire_${Date.now() + 6}`,
              fromCompId: ledId,
              fromPinId: 'cathode',
              toCompId: mcuCompId,
              toPinId: selectedMcu.type === 'arduino-uno' ? 'GND1' : 'GND',
              color: '#1e293b',
            });
          }
        }
      } else if (selectedPresetId === 'mcu-oled-sensor') {
        const oledDef = COMPONENT_CATALOG['oled-ssd1306'];
        const bmeDef = COMPONENT_CATALOG['bme280'] || COMPONENT_CATALOG['dht22'];

        if (oledDef) {
          const oledId = `oled_${Date.now() + 1}`;
          components.push({
            id: oledId,
            type: 'oled-ssd1306',
            label: 'OLED SSD1306',
            x: 480,
            y: 120,
            rotation: 0,
            properties: { ...oledDef.defaultProperties },
            pins: JSON.parse(JSON.stringify(oledDef.pins)),
          });
        }

        if (bmeDef) {
          const sensorId = `sensor_${Date.now() + 2}`;
          components.push({
            id: sensorId,
            type: bmeDef.type,
            label: bmeDef.name,
            x: 480,
            y: 280,
            rotation: 0,
            properties: { ...bmeDef.defaultProperties },
            pins: JSON.parse(JSON.stringify(bmeDef.pins)),
          });
        }
      }
    } else if (selectedPresetId === 'empty') {
      code = '// Clean Blank Project\nvoid setup() {\n}\n\nvoid loop() {\n}\n';
    }

    onCreateProject({
      name: trimmedName,
      description: projectDescription.trim(),
      targetMcu: selectedMcu.id,
      components,
      wires,
      code,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-[#181818] border border-gray-800 w-full max-w-3xl rounded-xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden text-gray-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-[#141414]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Create New Project
              </h2>
              <p className="text-xs text-gray-400">
                Choose your MCU controller, configuration preset, and initialize workspace
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Project Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Project Name *
              </label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g. Smart Greenhouse Controller"
                className="w-full px-3.5 py-2.5 bg-[#0e0e0e] border border-gray-800 rounded-lg text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Description / Notes (Optional)
              </label>
              <input
                type="text"
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                placeholder="e.g. IoT telemetry circuit with sensor bus"
                className="w-full px-3.5 py-2.5 bg-[#0e0e0e] border border-gray-800 rounded-lg text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Microcontroller Selection */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-2 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-blue-400" />
              <span>Target Microcontroller Platform</span>
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {MCU_OPTIONS.map((mcu) => {
                const isSelected = selectedMcuId === mcu.id;
                return (
                  <div
                    key={mcu.id}
                    onClick={() => setSelectedMcuId(mcu.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer relative flex flex-col justify-between ${
                      isSelected
                        ? 'bg-blue-950/30 border-blue-500 text-white shadow-md'
                        : 'bg-[#141414] hover:bg-[#1a1a1a] border-gray-800 text-gray-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-xs font-bold">{mcu.name}</span>
                        {isSelected && <Check className="w-4 h-4 text-blue-400 shrink-0" />}
                      </div>
                      <div className="text-[10px] text-blue-400/90 font-mono">{mcu.category}</div>
                      <p className="text-[11px] text-gray-400 mt-1.5 line-clamp-2 leading-relaxed">
                        {mcu.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-gray-800/80 flex items-center justify-between">
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-gray-800/80 text-gray-300 font-medium">
                        {mcu.badge}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Starting Layout Preset */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Starting Preset / Layout</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {STARTING_PRESETS.map((preset) => {
                const isSelected = selectedPresetId === preset.id;
                const Icon = preset.icon;
                return (
                  <div
                    key={preset.id}
                    onClick={() => setSelectedPresetId(preset.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                      isSelected
                        ? 'bg-blue-950/30 border-blue-500 text-white shadow-md'
                        : 'bg-[#141414] hover:bg-[#1a1a1a] border-gray-800 text-gray-300'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                        isSelected
                          ? 'bg-blue-600 text-white border-blue-400'
                          : 'bg-[#1e1e1e] text-gray-400 border-gray-700'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold">{preset.title}</div>
                      <div className="text-[10px] text-gray-400 mt-0.5 leading-snug">
                        {preset.description}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-gray-800 bg-[#141414] flex items-center justify-between">
          <div className="text-xs text-gray-400">
            Selected: <span className="text-white font-semibold">{selectedMcu.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleCreate}
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Project</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
