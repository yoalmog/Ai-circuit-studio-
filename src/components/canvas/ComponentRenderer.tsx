import React from 'react';
import { CircuitComponent, Pin } from '../../types/circuit';
import { COMPONENT_CATALOG } from '../catalog/componentDefinitions';

interface ComponentRendererProps {
  component: CircuitComponent;
  isSelected: boolean;
  onSelect: (id: string, e: React.MouseEvent) => void;
  onPinMouseDown: (compId: string, pin: Pin, e: React.MouseEvent) => void;
  onPinHover: (compId: string, pin: Pin | null) => void;
  hoveredPin: { compId: string; pinId: string } | null;
  ledBrightness?: number;
  rgbColor?: { r: number; g: number; b: number };
  servoAngle?: number;
  relayEnergized?: boolean;
  oledLines?: string[];
  isSimulationRunning?: boolean;
  onUpdateProperties?: (compId: string, props: Record<string, any>) => void;
}

export const ComponentRenderer: React.FC<ComponentRendererProps> = ({
  component,
  isSelected,
  onSelect,
  onPinMouseDown,
  onPinHover,
  hoveredPin,
  ledBrightness = 0,
  rgbColor = { r: 0, g: 0, b: 0 },
  servoAngle = 90,
  relayEnergized = false,
  oledLines = [],
  isSimulationRunning = false,
  onUpdateProperties,
}) => {
  const meta = COMPONENT_CATALOG[component.type] || COMPONENT_CATALOG['arduino-uno'];
  const pins = component.pins.length > 0 ? component.pins : meta.pins;

  const renderComponentBody = () => {
    switch (component.type) {
      case 'arduino-uno': {
        const d13Pin = pins.find((p) => p.id === 'D13');
        const isD13On = isSimulationRunning && (d13Pin?.state?.logicLevel === 1 || ledBrightness > 0);

        return (
          <g>
            {/* PCB Base */}
            <rect x="0" y="0" width="220" height="160" rx="8" fill="#00878F" stroke="#005B60" strokeWidth="2" />
            <rect x="4" y="4" width="212" height="152" rx="6" fill="none" stroke="#00A8B0" strokeWidth="1" opacity="0.6" />

            {/* USB Type B & DC Jack */}
            <rect x="-8" y="24" width="30" height="34" rx="2" fill="#94a3b8" stroke="#64748b" strokeWidth="1.5" />
            <rect x="-6" y="90" width="36" height="32" rx="3" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
            <circle cx="12" cy="106" r="4" fill="#64748b" />

            {/* ATmega328P Chip */}
            <rect x="85" y="70" width="90" height="35" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
            <text x="130" y="92" fill="#cbd5e1" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
              ATMEGA328P-PU
            </text>
            {/* Chip pins */}
            {Array.from({ length: 14 }).map((_, i) => (
              <React.Fragment key={i}>
                <rect x={90 + i * 5.8} y="66" width="3" height="4" fill="#94a3b8" />
                <rect x={90 + i * 5.8} y="105" width="3" height="4" fill="#94a3b8" />
              </React.Fragment>
            ))}

            {/* Quartz Crystal */}
            <rect x="52" y="75" width="18" height="26" rx="8" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
            <text x="61" y="90" fill="#475569" fontSize="6" fontWeight="bold" textAnchor="middle" transform="rotate(-90, 61, 90)">
              16.000
            </text>

            {/* Reset Button */}
            <rect x="28" y="16" width="14" height="14" rx="2" fill="#cbd5e1" />
            <circle cx="35" cy="23" r="4" fill="#dc2626" />

            {/* Onboard LEDs */}
            {/* Power LED (ON) */}
            <circle cx="48" cy="46" r="2.5" fill={isSimulationRunning ? '#22c55e' : '#15803d'} />
            <text x="48" y="55" fill="#e2e8f0" fontSize="6" textAnchor="middle">ON</text>
            {/* L LED (D13) */}
            <circle cx="62" cy="46" r="2.5" fill={isD13On ? '#facc15' : '#854d0e'} />
            <text x="62" y="55" fill="#e2e8f0" fontSize="6" textAnchor="middle">L</text>

            {/* Pin Header Headers (Top Digital, Bottom Analog/Power) */}
            <rect x="36" y="4" width="198" height="12" rx="2" fill="#0f172a" />
            <rect x="60" y="144" width="150" height="12" rx="2" fill="#0f172a" />

            {/* Silkscreen Text */}
            <text x="130" y="40" fill="#ffffff" fontSize="11" fontWeight="bold" letterSpacing="0.5">
              ARDUINO UNO
            </text>
            <text x="130" y="50" fill="#99f6e4" fontSize="7" fontWeight="500">
              DIGITAL (PWM ~)
            </text>
            <text x="130" y="140" fill="#99f6e4" fontSize="7" fontWeight="500">
              POWER & ANALOG IN
            </text>
          </g>
        );
      }

      case 'esp32': {
        const isBlueLedOn = isSimulationRunning;
        return (
          <g>
            {/* Black PCB */}
            <rect x="0" y="0" width="200" height="130" rx="6" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
            {/* Left & Right Header Blocks */}
            <rect x="4" y="10" width="12" height="110" rx="2" fill="#020617" />
            <rect x="184" y="10" width="12" height="110" rx="2" fill="#020617" />

            {/* ESP-WROOM-32 Metal RF Shield */}
            <rect x="32" y="25" width="105" height="75" rx="3" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.5" />
            <text x="84" y="55" fill="#334155" fontSize="10" fontWeight="bold" textAnchor="middle">
              ESP-WROOM-32
            </text>
            <text x="84" y="68" fill="#475569" fontSize="7" textAnchor="middle">
              Wi-Fi + BLE 240MHz
            </text>

            {/* PCB Antenna */}
            <path d="M 145 35 H 175 V 45 H 155 V 55 H 175 V 65 H 155 V 75 H 175 V 85 H 145" fill="none" stroke="#d97706" strokeWidth="2" />

            {/* Micro USB Port */}
            <rect x="-4" y="52" width="18" height="24" rx="2" fill="#94a3b8" />

            {/* Status LEDs & Buttons */}
            <circle cx="26" cy="20" r="2.5" fill={isBlueLedOn ? '#38bdf8' : '#0369a1'} />
            <text x="26" y="32" fill="#94a3b8" fontSize="6" textAnchor="middle">IO2</text>
            <rect x="22" y="98" width="8" height="8" rx="1" fill="#dc2626" />
            <text x="26" y="115" fill="#94a3b8" fontSize="6" textAnchor="middle">EN</text>

            <text x="100" y="18" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">
              ESP32 DEVKIT V1
            </text>
          </g>
        );
      }

      case 'breadboard': {
        return (
          <g>
            {/* Breadboard Body */}
            <rect x="0" y="0" width="320" height="180" rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
            {/* Power Rails (Top Red & Blue lines) */}
            <line x1="20" y1="14" x2="300" y2="14" stroke="#ef4444" strokeWidth="2" />
            <line x1="20" y1="28" x2="300" y2="28" stroke="#3b82f6" strokeWidth="2" />
            <text x="10" y="17" fill="#ef4444" fontSize="10" fontWeight="bold">+</text>
            <text x="10" y="31" fill="#3b82f6" fontSize="12" fontWeight="bold">-</text>

            {/* Power Rails (Bottom Red & Blue lines) */}
            <line x1="20" y1="152" x2="300" y2="152" stroke="#ef4444" strokeWidth="2" />
            <line x1="20" y1="166" x2="300" y2="166" stroke="#3b82f6" strokeWidth="2" />
            <text x="10" y="155" fill="#ef4444" fontSize="10" fontWeight="bold">+</text>
            <text x="10" y="169" fill="#3b82f6" fontSize="12" fontWeight="bold">-</text>

            {/* Center Trench */}
            <rect x="20" y="85" width="280" height="10" fill="#e2e8f0" />

            {/* Pin Holes Grid */}
            {Array.from({ length: 30 }).map((_, col) => (
              <React.Fragment key={col}>
                {/* Top rows A-E */}
                {Array.from({ length: 5 }).map((_, row) => (
                  <circle
                    key={`top_${col}_${row}`}
                    cx={35 + col * 8.8}
                    cy={42 + row * 8}
                    r="1.8"
                    fill="#334155"
                    stroke="#94a3b8"
                    strokeWidth="0.5"
                  />
                ))}
                {/* Bottom rows F-J */}
                {Array.from({ length: 5 }).map((_, row) => (
                  <circle
                    key={`bot_${col}_${row}`}
                    cx={35 + col * 8.8}
                    cy={102 + row * 8}
                    r="1.8"
                    fill="#334155"
                    stroke="#94a3b8"
                    strokeWidth="0.5"
                  />
                ))}
              </React.Fragment>
            ))}

            <text x="160" y="93" fill="#64748b" fontSize="7" fontWeight="bold" textAnchor="middle">
              SOLDERLESS BREADBOARD
            </text>
          </g>
        );
      }

      case 'led': {
        const color = component.properties?.color || 'red';
        const colorMap: Record<string, { base: string; lit: string; glow: string }> = {
          red: { base: '#dc2626', lit: '#ef4444', glow: 'rgba(239, 68, 68, 0.7)' },
          green: { base: '#16a34a', lit: '#22c55e', glow: 'rgba(34, 197, 94, 0.7)' },
          blue: { base: '#2563eb', lit: '#3b82f6', glow: 'rgba(59, 130, 246, 0.7)' },
          yellow: { base: '#ca8a04', lit: '#eab308', glow: 'rgba(234, 179, 8, 0.7)' },
          orange: { base: '#ea580c', lit: '#f97316', glow: 'rgba(249, 115, 22, 0.7)' },
          white: { base: '#cbd5e1', lit: '#ffffff', glow: 'rgba(255, 255, 255, 0.8)' },
        };
        const activeTheme = colorMap[color] || colorMap.red;
        const isLit = ledBrightness > 0.05;

        return (
          <g>
            {/* LED Glow Filter when powered */}
            {isLit && (
              <circle
                cx="30"
                cy="28"
                r={24 * ledBrightness + 8}
                fill={activeTheme.glow}
                filter="blur(4px)"
                opacity={ledBrightness}
              />
            )}

            {/* LED Metal Leads */}
            <path d="M 20 40 V 60" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 40 40 V 60" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />

            {/* Dome Base Ring */}
            <ellipse cx="30" cy="40" rx="18" ry="6" fill="#475569" />
            <ellipse cx="30" cy="38" rx="16" ry="5" fill={isLit ? activeTheme.lit : activeTheme.base} />

            {/* 5mm Epoxy Dome */}
            <path
              d="M 14 38 C 14 12, 46 12, 46 38 Z"
              fill={isLit ? activeTheme.lit : activeTheme.base}
              opacity={isLit ? 0.95 : 0.8}
            />

            {/* Internal Anvil & Post */}
            <path d="M 24 36 L 27 24 H 33 L 36 36" fill="none" stroke="#f8fafc" strokeWidth="1.5" opacity="0.6" />
            {/* Dome Highlight Reflection */}
            <ellipse cx="23" cy="22" rx="4" ry="7" fill="#ffffff" opacity={isLit ? 0.6 : 0.4} transform="rotate(-20, 23, 22)" />

            <text x="30" y="68" fill="#64748b" fontSize="7" textAnchor="middle" fontWeight="bold">
              {component.label || color.toUpperCase()}
            </text>
          </g>
        );
      }

      case 'rgb-led': {
        const isLit = rgbColor.r > 10 || rgbColor.g > 10 || rgbColor.b > 10;
        const colorCss = `rgb(${rgbColor.r}, ${rgbColor.g}, ${rgbColor.b})`;

        return (
          <g>
            {isLit && (
              <circle cx="40" cy="28" r="28" fill={colorCss} opacity="0.6" filter="blur(6px)" />
            )}
            {/* 4 Leads */}
            <path d="M 15 42 V 65" stroke="#94a3b8" strokeWidth="2" />
            <path d="M 32 42 V 65" stroke="#64748b" strokeWidth="2.5" />
            <path d="M 49 42 V 65" stroke="#94a3b8" strokeWidth="2" />
            <path d="M 65 42 V 65" stroke="#94a3b8" strokeWidth="2" />

            <ellipse cx="40" cy="42" rx="24" ry="7" fill="#475569" />
            <path
              d="M 18 42 C 18 10, 62 10, 62 42 Z"
              fill={isLit ? colorCss : '#e2e8f0'}
              opacity={isLit ? 0.9 : 0.5}
            />
            <text x="40" y="74" fill="#64748b" fontSize="7" textAnchor="middle">RGB LED</text>
          </g>
        );
      }

      case 'resistor': {
        const resVal = component.properties?.resistance || 220;
        return (
          <g>
            {/* Metal Leads */}
            <line x1="6" y1="17" x2="16" y2="17" stroke="#94a3b8" strokeWidth="2.5" />
            <line x1="54" y1="17" x2="64" y2="17" stroke="#94a3b8" strokeWidth="2.5" />

            {/* Beige Ceramic Body */}
            <rect x="16" y="8" width="38" height="18" rx="6" fill="#fde68a" stroke="#d97706" strokeWidth="1" />

            {/* 4 Color Bands */}
            <rect x="22" y="8" width="3" height="18" fill="#dc2626" /> {/* Band 1 */}
            <rect x="28" y="8" width="3" height="18" fill="#dc2626" /> {/* Band 2 */}
            <rect x="34" y="8" width="3" height="18" fill="#78350f" /> {/* Multiplier */}
            <rect x="44" y="8" width="3" height="18" fill="#fbbf24" /> {/* Gold Tolerance */}

            <text x="35" y="32" fill="#475569" fontSize="8" fontWeight="bold" textAnchor="middle">
              {component.properties?.value ? `${component.properties.value}Ω` : `${resVal}Ω`}
            </text>
          </g>
        );
      }

      case 'potentiometer': {
        const pct = component.properties?.valuePct ?? 50;
        const knobAngle = -135 + (pct / 100) * 270;

        return (
          <g>
            {/* Metallic Body */}
            <circle cx="37" cy="35" r="28" fill="#0284c7" stroke="#0369a1" strokeWidth="2" />
            {/* Outer dial ring */}
            <circle cx="37" cy="35" r="22" fill="#334155" />

            {/* Interactive Rotating Knob */}
            <g
              transform={`rotate(${knobAngle}, 37, 35)`}
              className="cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                if (onUpdateProperties) {
                  const nextPct = (pct + 25) % 125;
                  onUpdateProperties(component.id, { valuePct: nextPct > 100 ? 0 : nextPct });
                }
              }}
            >
              <circle cx="37" cy="35" r="16" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
              <rect x="35" y="21" width="4" height="10" rx="1" fill="#0284c7" />
            </g>

            {/* 3 Terminals */}
            <rect x="12" y="60" width="6" height="12" fill="#94a3b8" />
            <rect x="34" y="60" width="6" height="12" fill="#94a3b8" />
            <rect x="57" y="60" width="6" height="12" fill="#94a3b8" />

            <text x="37" y="78" fill="#475569" fontSize="7" fontWeight="bold" textAnchor="middle">
              {pct}% ({Math.round((pct / 100) * 5 * 10) / 10}V)
            </text>
          </g>
        );
      }

      case 'servo': {
        const angle = servoAngle ?? (component.properties?.angleDeg || 90);
        return (
          <g>
            {/* Blue Translucent Plastic Case */}
            <rect x="10" y="20" width="80" height="48" rx="4" fill="#2563eb" stroke="#1d4ed8" strokeWidth="1.5" opacity="0.9" />
            <rect x="2" y="32" width="96" height="10" rx="1" fill="#1d4ed8" />
            {/* Mounting holes */}
            <circle cx="6" cy="37" r="2" fill="#ffffff" />
            <circle cx="94" cy="37" r="2" fill="#ffffff" />

            {/* Geared Horn Output Shaft */}
            <circle cx="35" cy="44" r="14" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" />

            {/* Rotating Servo Horn */}
            <g transform={`rotate(${angle - 90}, 35, 44)`} style={{ transition: 'transform 0.1s ease-out' }}>
              <rect x="15" y="41" width="40" height="6" rx="3" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
              <circle cx="35" cy="44" r="4" fill="#64748b" />
              <circle cx="20" cy="44" r="1.5" fill="#334155" />
              <circle cx="50" cy="44" r="1.5" fill="#334155" />
            </g>

            {/* Cable Leads */}
            <line x1="25" y1="68" x2="25" y2="82" stroke="#78350f" strokeWidth="2" /> {/* GND Brown */}
            <line x1="50" y1="68" x2="50" y2="82" stroke="#dc2626" strokeWidth="2" /> {/* VCC Red */}
            <line x1="75" y1="68" x2="75" y2="82" stroke="#ea580c" strokeWidth="2" /> {/* SIG Orange */}

            <text x="50" y="16" fill="#1e293b" fontSize="8" fontWeight="bold" textAnchor="middle">
              SG90 Servo ({Math.round(angle)}°)
            </text>
          </g>
        );
      }

      case 'buzzer': {
        const isBuzzing = isSimulationRunning && ledBrightness > 0;
        return (
          <g>
            {/* Black Piezo Cylinder */}
            <circle cx="35" cy="35" r="26" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
            <circle cx="35" cy="35" r="20" fill="#334155" />
            {/* Sound Wave Hole */}
            <circle cx="35" cy="35" r="7" fill="#020617" />

            {/* Acoustic Ripple Waves when active */}
            {isBuzzing && (
              <>
                <circle cx="35" cy="35" r="30" fill="none" stroke="#38bdf8" strokeWidth="1.5" opacity="0.8" className="animate-ping" />
                <circle cx="35" cy="35" r="36" fill="none" stroke="#38bdf8" strokeWidth="1" opacity="0.4" />
              </>
            )}

            <text x="18" y="24" fill="#ef4444" fontSize="12" fontWeight="bold">+</text>
            <text x="35" y="68" fill="#64748b" fontSize="7" textAnchor="middle" fontWeight="bold">BUZZER</text>
          </g>
        );
      }

      case 'relay': {
        return (
          <g>
            {/* Blue Relay PCB & Cube */}
            <rect x="0" y="0" width="110" height="80" rx="4" fill="#0284c7" stroke="#0369a1" strokeWidth="1.5" />
            <rect x="30" y="10" width="50" height="60" rx="2" fill="#0369a1" stroke="#075985" strokeWidth="1.5" />
            <text x="55" y="32" fill="#ffffff" fontSize="8" fontWeight="bold" textAnchor="middle">
              SONGLE
            </text>
            <text x="55" y="44" fill="#bae6fd" fontSize="7" textAnchor="middle">
              5VDC RELAY
            </text>

            {/* Switching Status LED */}
            <circle cx="95" cy="70" r="3" fill={relayEnergized ? '#22c55e' : '#dc2626'} />
            <text x="95" y="78" fill="#e0f2fe" fontSize="5" textAnchor="middle">
              {relayEnergized ? 'ON' : 'OFF'}
            </text>
          </g>
        );
      }

      case 'oled-ssd1306': {
        return (
          <g>
            {/* Blue PCB */}
            <rect x="0" y="0" width="120" height="100" rx="4" fill="#1e3a8a" stroke="#172554" strokeWidth="2" />
            {/* OLED Glass Screen */}
            <rect x="10" y="22" width="100" height="68" rx="2" fill="#020617" stroke="#0f172a" strokeWidth="1.5" />

            {/* Real-time Display Buffer rendering */}
            <g fill="#38bdf8" fontFamily="monospace" fontSize="7">
              {oledLines.length > 0 ? (
                oledLines.map((line, idx) => (
                  <text key={idx} x="14" y={36 + idx * 12}>
                    {line}
                  </text>
                ))
              ) : (
                <>
                  <text x="14" y="36" fill="#facc15">SSD1306 128x64</text>
                  <text x="14" y="48">Ready for I2C</text>
                  <text x="14" y="60">Addr: 0x3C</text>
                  <text x="14" y="72" fill="#4ade80">● ONLINE</text>
                </>
              )}
            </g>

            <text x="60" y="96" fill="#cbd5e1" fontSize="7" textAnchor="middle">
              0.96" I2C OLED
            </text>
          </g>
        );
      }

      case 'ultrasonic': {
        const dist = component.properties?.distanceCm ?? 35;
        return (
          <g>
            {/* Blue PCB */}
            <rect x="0" y="0" width="120" height="75" rx="4" fill="#0284c7" stroke="#0369a1" strokeWidth="2" />
            {/* Dual Sonar Transducer Barrels */}
            <circle cx="34" cy="32" r="20" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
            <circle cx="34" cy="32" r="14" fill="#94a3b8" />
            <text x="34" y="35" fill="#1e293b" fontSize="9" fontWeight="bold" textAnchor="middle">T</text>

            <circle cx="86" cy="32" r="20" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
            <circle cx="86" cy="32" r="14" fill="#94a3b8" />
            <text x="86" y="35" fill="#1e293b" fontSize="9" fontWeight="bold" textAnchor="middle">R</text>

            {/* Interactive Distance Tag / Slider click */}
            <g
              className="cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                if (onUpdateProperties) {
                  const nextDist = dist >= 100 ? 10 : dist + 20;
                  onUpdateProperties(component.id, { distanceCm: nextDist });
                }
              }}
            >
              <rect x="35" y="56" width="50" height="14" rx="3" fill="#0f172a" opacity="0.8" />
              <text x="60" y="66" fill="#38bdf8" fontSize="8" fontWeight="bold" textAnchor="middle">
                {dist} cm
              </text>
            </g>
          </g>
        );
      }

      case 'pushbutton': {
        const isPressed = component.properties?.isPressed || false;
        return (
          <g
            className="cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              if (onUpdateProperties) {
                onUpdateProperties(component.id, { isPressed: !isPressed });
              }
            }}
          >
            <rect x="5" y="8" width="55" height="50" rx="4" fill="#334155" stroke="#1e293b" strokeWidth="1.5" />
            {/* 4 Metal Legs */}
            <rect x="0" y="14" width="8" height="6" fill="#94a3b8" />
            <rect x="0" y="44" width="8" height="6" fill="#94a3b8" />
            <rect x="57" y="14" width="8" height="6" fill="#94a3b8" />
            <rect x="57" y="44" width="8" height="6" fill="#94a3b8" />

            {/* Tactile Button Plunger */}
            <circle
              cx="32"
              cy="33"
              r={isPressed ? 14 : 17}
              fill={isPressed ? '#991b1b' : '#dc2626'}
              stroke="#7f1d1d"
              strokeWidth="2"
            />
            <text x="32" y="62" fill="#cbd5e1" fontSize="6" textAnchor="middle">
              {isPressed ? 'PRESSED' : 'CLICK ME'}
            </text>
          </g>
        );
      }

      case 'dht22': {
        const temp = component.properties?.temperatureC ?? 24.5;
        const hum = component.properties?.humidityPct ?? 48;
        return (
          <g
            className="cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              if (onUpdateProperties) {
                const nextTemp = temp >= 35 ? 15 : temp + 5;
                onUpdateProperties(component.id, { temperatureC: nextTemp });
              }
            }}
          >
            {/* White Plastic Perforated Grid */}
            <rect x="0" y="0" width="70" height="75" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
            {Array.from({ length: 4 }).map((_, row) =>
              Array.from({ length: 4 }).map((_, col) => (
                <rect
                  key={`${row}_${col}`}
                  x={12 + col * 12}
                  y={12 + row * 10}
                  width="8"
                  height="6"
                  rx="1"
                  fill="#e2e8f0"
                />
              ))
            )}
            <text x="35" y="62" fill="#0284c7" fontSize="7" fontWeight="bold" textAnchor="middle">
              {temp}°C | {hum}%
            </text>
          </g>
        );
      }

      case 'arduino-nano': {
        const d13Pin = pins.find((p) => p.id === 'D13');
        const isD13On = isSimulationRunning && (d13Pin?.state?.logicLevel === 1 || ledBrightness > 0);
        return (
          <g>
            <rect x="0" y="0" width="175" height="72" rx="4" fill="#00878F" stroke="#005f66" strokeWidth="2" />
            {/* USB Mini-B Connector */}
            <rect x="-2" y="24" width="22" height="24" rx="2" fill="#cbd5e1" stroke="#64748b" strokeWidth="1" />
            {/* ATmega328P TQFP MCU */}
            <rect x="80" y="22" width="28" height="28" rx="2" fill="#1e293b" />
            <circle cx="85" cy="27" r="1.5" fill="#64748b" />
            <text x="94" y="38" fill="#e2e8f0" fontSize="5" fontWeight="bold" textAnchor="middle">
              328P
            </text>
            {/* Reset Button */}
            <rect x="42" y="28" width="14" height="14" rx="2" fill="#cbd5e1" />
            <circle cx="49" cy="35" r="3.5" fill="#dc2626" />
            {/* Status LEDs */}
            <circle cx="64" cy="24" r="2" fill={isSimulationRunning ? '#22c55e' : '#15803d'} />
            <text x="64" y="32" fill="#e2e8f0" fontSize="4" textAnchor="middle">PWR</text>
            <circle cx="64" cy="40" r="2" fill={isD13On ? '#facc15' : '#854d0e'} />
            <text x="64" y="48" fill="#e2e8f0" fontSize="4" textAnchor="middle">L</text>
            {/* Headers */}
            <rect x="10" y="4" width="158" height="8" rx="1" fill="#0f172a" />
            <rect x="10" y="60" width="158" height="8" rx="1" fill="#0f172a" />
            <text x="135" y="38" fill="#ffffff" fontSize="8" fontWeight="bold">
              NANO
            </text>
          </g>
        );
      }

      case 'arduino-mega': {
        const d13Pin = pins.find((p) => p.id === 'D13');
        const isD13On = isSimulationRunning && (d13Pin?.state?.logicLevel === 1 || ledBrightness > 0);
        return (
          <g>
            <rect x="0" y="0" width="250" height="160" rx="8" fill="#00878F" stroke="#005f66" strokeWidth="2" />
            {/* USB Type-B Port */}
            <rect x="-4" y="15" width="36" height="30" rx="2" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5" />
            {/* DC Barrel Jack */}
            <rect x="-4" y="95" width="44" height="42" rx="3" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
            {/* Large ATmega2560 MCU */}
            <rect x="110" y="55" width="44" height="44" rx="3" fill="#1e293b" />
            <text x="132" y="79" fill="#e2e8f0" fontSize="7" fontWeight="bold" textAnchor="middle">
              MEGA 2560
            </text>
            {/* Header Rails */}
            <rect x="36" y="4" width="206" height="12" rx="2" fill="#0f172a" />
            <rect x="80" y="144" width="130" height="12" rx="2" fill="#0f172a" />
            <circle cx="58" cy="46" r="2.5" fill={isD13On ? '#facc15' : '#854d0e'} />
            <text x="58" y="55" fill="#e2e8f0" fontSize="6" textAnchor="middle">L</text>
            <text x="132" y="38" fill="#ffffff" fontSize="12" fontWeight="bold">
              ARDUINO MEGA
            </text>
          </g>
        );
      }

      case 'esp32-c3': {
        return (
          <g>
            <rect x="0" y="0" width="140" height="85" rx="5" fill="#475569" stroke="#1e293b" strokeWidth="2" />
            {/* USB-C */}
            <rect x="-3" y="28" width="16" height="28" rx="3" fill="#cbd5e1" stroke="#64748b" strokeWidth="1" />
            {/* ESP32-C3 Chip */}
            <rect x="32" y="18" width="48" height="48" rx="2" fill="#1e293b" />
            <text x="56" y="42" fill="#38bdf8" fontSize="7" fontWeight="bold" textAnchor="middle">
              ESP32-C3
            </text>
            <text x="56" y="52" fill="#94a3b8" fontSize="5" textAnchor="middle">
              RISC-V 160MHz
            </text>
            {/* Ceramic Antenna */}
            <rect x="88" y="26" width="16" height="32" rx="1" fill="#3b82f6" opacity="0.8" />
            {/* Left & Right Pins */}
            <rect x="6" y="10" width="8" height="65" rx="1" fill="#0f172a" />
            <rect x="126" y="10" width="8" height="65" rx="1" fill="#0f172a" />
            <circle cx="112" cy="22" r="2" fill={isSimulationRunning ? '#38bdf8' : '#0369a1'} />
            <text x="112" y="16" fill="#cbd5e1" fontSize="6" textAnchor="middle">
              SuperMini
            </text>
          </g>
        );
      }

      case 'esp32-cam': {
        const flashActive = component.properties?.flashOn || false;
        return (
          <g>
            <rect x="0" y="0" width="170" height="120" rx="6" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
            {/* OV2640 Camera Lens */}
            <circle cx="85" cy="55" r="24" fill="#0f172a" stroke="#475569" strokeWidth="3" />
            <circle cx="85" cy="55" r="16" fill="#1e1b4b" stroke="#3b82f6" strokeWidth="1.5" />
            <circle cx="82" cy="52" r="5" fill="#60a5fa" opacity="0.6" />
            {/* Flash Light LED */}
            <rect x="125" y="20" width="14" height="14" rx="2" fill={flashActive ? '#fef08a' : '#fef9c3'} stroke="#ca8a04" strokeWidth="1" />
            {flashActive && <circle cx="132" cy="27" r="12" fill="#facc15" opacity="0.4" />}
            {/* MicroSD Slot */}
            <rect x="60" y="92" width="50" height="24" rx="2" fill="#94a3b8" />
            <text x="85" y="18" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">
              ESP32-CAM AI VISION
            </text>
            {/* Left & Right Pins */}
            <rect x="6" y="12" width="8" height="96" rx="1" fill="#020617" />
            <rect x="156" y="12" width="8" height="96" rx="1" fill="#020617" />
          </g>
        );
      }

      case 'bme280': {
        const temp = component.properties?.temperatureC ?? 23.8;
        const press = component.properties?.pressureHpa ?? 1013.25;
        return (
          <g
            className="cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              if (onUpdateProperties) {
                const nextTemp = temp > 30 ? 18 : temp + 2.5;
                onUpdateProperties(component.id, { temperatureC: nextTemp });
              }
            }}
          >
            <rect x="0" y="0" width="75" height="65" rx="4" fill="#6366f1" stroke="#4338ca" strokeWidth="1.5" />
            {/* Metallic BME280 Sensor Canister */}
            <rect x="25" y="12" width="25" height="20" rx="2" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
            <circle cx="30" cy="18" r="1.5" fill="#334155" />
            <text x="37" y="24" fill="#334155" fontSize="4.5" fontWeight="bold" textAnchor="middle">
              BME280
            </text>
            <rect x="8" y="50" width="59" height="10" rx="1" fill="#0f172a" />
            <text x="37.5" y="44" fill="#ffffff" fontSize="5.5" fontWeight="bold" textAnchor="middle">
              {temp}°C | {Math.round(press)} hPa
            </text>
          </g>
        );
      }

      case 'joystick': {
        const xVal = component.properties?.xPct ?? 50;
        const yVal = component.properties?.yPct ?? 50;
        const knobX = 47.5 + ((xVal - 50) / 50) * 16;
        const knobY = 47.5 + ((yVal - 50) / 50) * 16;
        return (
          <g
            className="cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              if (onUpdateProperties) {
                const newX = xVal > 80 ? 20 : xVal + 30;
                onUpdateProperties(component.id, { xPct: newX });
              }
            }}
          >
            <rect x="0" y="0" width="95" height="95" rx="6" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
            {/* Gimbal Ring */}
            <circle cx="47.5" cy="47.5" r="32" fill="#0f172a" stroke="#475569" strokeWidth="2" />
            <circle cx="47.5" cy="47.5" r="24" fill="#334155" />
            {/* Joystick Knob */}
            <circle cx={knobX} cy={knobY} r="15" fill="#020617" stroke="#38bdf8" strokeWidth="2" />
            <circle cx={knobX} cy={knobY} r="6" fill="#38bdf8" opacity="0.7" />
            {/* Header */}
            <rect x="10" y="14" width="8" height="70" rx="1" fill="#020617" />
            <text x="47.5" y="90" fill="#94a3b8" fontSize="6" textAnchor="middle">
              X:{xVal}% Y:{yVal}%
            </text>
          </g>
        );
      }

      case 'motor-l298n': {
        return (
          <g>
            <rect x="0" y="0" width="155" height="125" rx="6" fill="#dc2626" stroke="#991b1b" strokeWidth="2" />
            {/* Black Aluminum Heatsink */}
            <rect x="42" y="15" width="70" height="50" rx="2" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
            {Array.from({ length: 6 }).map((_, i) => (
              <line key={i} x1={48 + i * 11} y1="16" x2={48 + i * 11} y2="64" stroke="#475569" strokeWidth="2" />
            ))}
            {/* Blue Screw Terminals: Motor A (Left), Motor B (Right), Power (Bottom) */}
            <rect x="6" y="35" width="16" height="50" rx="2" fill="#2563eb" />
            <rect x="133" y="35" width="16" height="50" rx="2" fill="#2563eb" />
            <rect x="20" y="105" width="50" height="16" rx="2" fill="#2563eb" />
            {/* Logic Header */}
            <rect x="80" y="108" width="70" height="12" rx="1" fill="#0f172a" />
            <text x="77" y="78" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">
              L298N DRIVER
            </text>
          </g>
        );
      }

      case 'dc-motor': {
        const rpm = component.properties?.targetRpm ?? 160;
        const isSpinning = isSimulationRunning;
        return (
          <g>
            {/* Yellow TT Gearbox Body */}
            <rect x="0" y="0" width="85" height="60" rx="4" fill="#eab308" stroke="#ca8a04" strokeWidth="1.5" />
            <rect x="85" y="15" width="30" height="30" rx="2" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
            {/* Rotating Output Shaft / Wheel */}
            <circle cx="45" cy="30" r="18" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
            <circle cx="45" cy="30" r="8" fill="#e2e8f0" />
            {isSpinning && (
              <line
                x1="45"
                y1="14"
                x2="45"
                y2="46"
                stroke="#38bdf8"
                strokeWidth="3"
                transform={`rotate(${(Date.now() / 4) % 360}, 45, 30)`}
              />
            )}
            <text x="45" y="72" fill="#e2e8f0" fontSize="7" fontWeight="bold" textAnchor="middle">
              {isSpinning ? `${rpm} RPM` : 'STOPPED'}
            </text>
          </g>
        );
      }

      case 'rgb-matrix-8x8': {
        const brightness = component.properties?.brightness ?? 75;
        const colors = [
          '#ef4444', '#f97316', '#eab308', '#22c55e',
          '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899',
        ];
        return (
          <g>
            <rect x="0" y="0" width="130" height="130" rx="6" fill="#0f172a" stroke="#1e293b" strokeWidth="2" />
            {Array.from({ length: 8 }).map((_, r) =>
              Array.from({ length: 8 }).map((_, c) => {
                const color = isSimulationRunning ? colors[(r + c) % colors.length] : '#334155';
                return (
                  <circle
                    key={`${r}_${c}`}
                    cx={18 + c * 13.5}
                    cy={18 + r * 13.5}
                    r="4.5"
                    fill={color}
                    opacity={isSimulationRunning ? brightness / 100 : 0.3}
                  />
                );
              })
            )}
            {/* Headers */}
            <rect x="8" y="25" width="8" height="80" rx="1" fill="#020617" />
            <rect x="114" y="55" width="8" height="20" rx="1" fill="#020617" />
          </g>
        );
      }

      case 'battery-18650-2s': {
        return (
          <g>
            <rect x="0" y="0" width="110" height="75" rx="6" fill="#1e3a8a" stroke="#1d4ed8" strokeWidth="2" />
            {/* 2 Cylindrical Cells */}
            <rect x="10" y="10" width="75" height="24" rx="4" fill="#0284c7" />
            <rect x="10" y="40" width="75" height="24" rx="4" fill="#0284c7" />
            <rect x="85" y="15" width="6" height="14" rx="1" fill="#e2e8f0" />
            <rect x="85" y="45" width="6" height="14" rx="1" fill="#e2e8f0" />
            <text x="47" y="26" fill="#ffffff" fontSize="7" fontWeight="bold">
              18650 3.7V
            </text>
            <text x="47" y="56" fill="#ffffff" fontSize="7" fontWeight="bold">
              18650 3.7V
            </text>
            <text x="55" y="70" fill="#93c5fd" fontSize="6" fontWeight="bold" textAnchor="middle">
              7.4V 2600mAh (2S)
            </text>
          </g>
        );
      }

      default: {
        return (
          <g>
            <rect
              x="0"
              y="0"
              width={meta.width}
              height={meta.height}
              rx="6"
              fill="#1e293b"
              stroke="#475569"
              strokeWidth="2"
            />
            <text
              x={meta.width / 2}
              y={meta.height / 2}
              fill="#f8fafc"
              fontSize="10"
              fontWeight="bold"
              textAnchor="middle"
            >
              {component.label || meta.name}
            </text>
          </g>
        );
      }
    }
  };

  return (
    <g
      id={`comp_${component.id}`}
      transform={`translate(${component.x}, ${component.y}) rotate(${component.rotation || 0}, ${meta.width / 2}, ${meta.height / 2})`}
      className="cursor-move select-none"
      onClick={(e) => onSelect(component.id, e)}
    >
      {/* Selection Halo */}
      {isSelected && (
        <rect
          x="-6"
          y="-6"
          width={meta.width + 12}
          height={meta.height + 12}
          rx="10"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
      )}

      {/* Component Artwork */}
      {renderComponentBody()}

      {/* Pin Terminals */}
      {pins.map((pin) => {
        const isHovered = hoveredPin?.compId === component.id && hoveredPin?.pinId === pin.id;
        const isVcc = pin.type === 'power' || pin.voltage === 5.0 || pin.voltage === 3.3;
        const isGnd = pin.type === 'ground' || pin.id.includes('GND');

        return (
          <g
            key={pin.id}
            id={`pin_${component.id}_${pin.id}`}
            transform={`translate(${pin.relX}, ${pin.relY})`}
            className="cursor-crosshair group"
            onMouseDown={(e) => {
              e.stopPropagation();
              onPinMouseDown(component.id, pin, e);
            }}
            onMouseEnter={() => onPinHover(component.id, pin)}
            onMouseLeave={() => onPinHover(component.id, null)}
          >
            {/* Outer Glow / Hitbox */}
            <circle
              cx="0"
              cy="0"
              r={isHovered ? 8 : 5}
              fill={isHovered ? '#38bdf8' : isVcc ? '#ef4444' : isGnd ? '#0f172a' : '#eab308'}
              fillOpacity={isHovered ? 0.9 : 0.6}
              stroke="#ffffff"
              strokeWidth={isHovered ? 2 : 1}
            />

            {/* Pin Center Terminal Dot */}
            <circle cx="0" cy="0" r="2.5" fill="#ffffff" />

            {/* Pin Label Tooltip on Hover */}
            {isHovered && (
              <g transform="translate(0, -14)" pointerEvents="none">
                <rect
                  x="-28"
                  y="-12"
                  width="56"
                  height="16"
                  rx="3"
                  fill="#0f172a"
                  stroke="#38bdf8"
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y="-1"
                  fill="#f8fafc"
                  fontSize="8"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {pin.label || pin.name}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};
