import { CircuitComponent, Wire } from '../types/circuit';

export interface StarterTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  targetMcu: 'arduino-uno' | 'esp32' | 'pico' | 'attiny85';
  components: CircuitComponent[];
  wires: Wire[];
  code: string;
}

export const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    id: 'arduino-blink-chaser',
    name: 'Arduino Uno 3-LED Traffic Light / Chaser',
    category: 'Beginner',
    description: 'Classic starter with Red, Yellow, and Green LEDs with 220Ω current-limiting resistors and sequential timing.',
    targetMcu: 'arduino-uno',
    code: `// 3-LED Traffic Light & Chaser Sequence
const int RED_PIN = 12;
const int YELLOW_PIN = 11;
const int GREEN_PIN = 10;

void setup() {
  Serial.begin(9600);
  Serial.println("Traffic Light Controller Initialized");
  pinMode(RED_PIN, OUTPUT);
  pinMode(YELLOW_PIN, OUTPUT);
  pinMode(GREEN_PIN, OUTPUT);
}

void loop() {
  // 1. Red Phase (Stop)
  Serial.println("State: RED (Stop)");
  digitalWrite(RED_PIN, HIGH);
  digitalWrite(YELLOW_PIN, LOW);
  digitalWrite(GREEN_PIN, LOW);
  delay(2000);

  // 2. Red + Yellow (Prepare)
  Serial.println("State: RED+YELLOW (Prepare)");
  digitalWrite(YELLOW_PIN, HIGH);
  delay(1000);

  // 3. Green Phase (Go)
  Serial.println("State: GREEN (Go)");
  digitalWrite(RED_PIN, LOW);
  digitalWrite(YELLOW_PIN, LOW);
  digitalWrite(GREEN_PIN, HIGH);
  delay(2500);

  // 4. Yellow Phase (Caution)
  Serial.println("State: YELLOW (Caution)");
  digitalWrite(GREEN_PIN, LOW);
  digitalWrite(YELLOW_PIN, HIGH);
  delay(1000);
}`,
    components: [
      {
        id: 'mcu_1',
        type: 'arduino-uno',
        label: 'Arduino Uno R3',
        x: 100,
        y: 180,
        rotation: 0,
        properties: { board: 'Arduino Uno R3', voltage: 5.0 },
        pins: [],
      },
      {
        id: 'led_red',
        type: 'led',
        label: 'Red LED',
        x: 390,
        y: 120,
        rotation: 0,
        properties: { color: 'red', forwardVoltage: 2.0 },
        pins: [],
      },
      {
        id: 'led_yellow',
        type: 'led',
        label: 'Yellow LED',
        x: 480,
        y: 120,
        rotation: 0,
        properties: { color: 'yellow', forwardVoltage: 2.1 },
        pins: [],
      },
      {
        id: 'led_green',
        type: 'led',
        label: 'Green LED',
        x: 570,
        y: 120,
        rotation: 0,
        properties: { color: 'green', forwardVoltage: 2.2 },
        pins: [],
      },
      {
        id: 'res_1',
        type: 'resistor',
        label: 'R1 (220Ω)',
        x: 385,
        y: 220,
        rotation: 90,
        properties: { value: '220', resistance: 220 },
        pins: [],
      },
      {
        id: 'res_2',
        type: 'resistor',
        label: 'R2 (220Ω)',
        x: 475,
        y: 220,
        rotation: 90,
        properties: { value: '220', resistance: 220 },
        pins: [],
      },
      {
        id: 'res_3',
        type: 'resistor',
        label: 'R3 (220Ω)',
        x: 565,
        y: 220,
        rotation: 90,
        properties: { value: '220', resistance: 220 },
        pins: [],
      },
    ],
    wires: [
      { id: 'w1', fromCompId: 'mcu_1', fromPinId: 'D12', toCompId: 'led_red', toPinId: 'anode', color: '#ef4444' },
      { id: 'w2', fromCompId: 'mcu_1', fromPinId: 'D11', toCompId: 'led_yellow', toPinId: 'anode', color: '#eab308' },
      { id: 'w3', fromCompId: 'mcu_1', fromPinId: 'D10', toCompId: 'led_green', toPinId: 'anode', color: '#22c55e' },
      { id: 'w4', fromCompId: 'led_red', fromPinId: 'cathode', toCompId: 'res_1', toPinId: 'pin1', color: '#0f172a' },
      { id: 'w5', fromCompId: 'led_yellow', fromPinId: 'cathode', toCompId: 'res_2', toPinId: 'pin1', color: '#0f172a' },
      { id: 'w6', fromCompId: 'led_green', fromPinId: 'cathode', toCompId: 'res_3', toPinId: 'pin1', color: '#0f172a' },
      { id: 'w7', fromCompId: 'res_1', fromPinId: 'pin2', toCompId: 'mcu_1', toPinId: 'GND_TOP', color: '#0f172a' },
      { id: 'w8', fromCompId: 'res_2', fromPinId: 'pin2', toCompId: 'mcu_1', toPinId: 'GND_TOP', color: '#0f172a' },
      { id: 'w9', fromCompId: 'res_3', fromPinId: 'pin2', toCompId: 'mcu_1', toPinId: 'GND_TOP', color: '#0f172a' },
    ],
  },
  {
    id: 'ultrasonic-parking-radar',
    name: 'Ultrasonic Radar with Buzzer & OLED',
    category: 'Sensors & Audio',
    description: 'Measures obstacle distance with HC-SR04 sonar, sounds piezo buzzer alerts, and displays distance in cm on 128x64 OLED.',
    targetMcu: 'arduino-uno',
    code: `// Ultrasonic Parking Assist & Alert System
#include <Wire.h>
#include <Adafruit_SSD1306.h>

const int TRIG_PIN = 9;
const int ECHO_PIN = 8;
const int BUZZER_PIN = 7;
const int LED_WARN_PIN = 6;

Adafruit_SSD1306 display(128, 64, &Wire, -1);

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_WARN_PIN, OUTPUT);

  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(1);
  display.setCursor(0, 10);
  display.println("Radar System Active");
  display.display();
}

void loop() {
  // Send 10us Ultrasonic Pulse
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  // Read Echo Pulse
  long duration = pulseIn(ECHO_PIN, HIGH);
  float distance = duration * 0.0343 / 2.0;

  Serial.print("Distance: ");
  Serial.print(distance);
  Serial.println(" cm");

  // OLED Visual Display
  display.clearDisplay();
  display.setCursor(0, 0);
  display.println("Tinkered Sonar Radar");
  display.setCursor(0, 20);
  display.print("Distance: ");
  display.print(distance);
  display.println(" cm");

  // Distance Threshold Audio/Visual Warning
  if (distance < 15.0) {
    display.setCursor(0, 40);
    display.println("!! DANGER - STOP !!");
    digitalWrite(LED_WARN_PIN, HIGH);
    tone(BUZZER_PIN, 2000, 150);
  } else if (distance < 30.0) {
    display.setCursor(0, 40);
    display.println("Warning: Close");
    digitalWrite(LED_WARN_PIN, (millis() / 200) % 2);
    tone(BUZZER_PIN, 1000, 80);
  } else {
    display.setCursor(0, 40);
    display.println("Status: Path Clear");
    digitalWrite(LED_WARN_PIN, LOW);
    noTone(BUZZER_PIN);
  }
  display.display();

  delay(100);
}`,
    components: [
      {
        id: 'mcu_1',
        type: 'arduino-uno',
        label: 'Arduino Uno R3',
        x: 100,
        y: 180,
        rotation: 0,
        properties: { board: 'Arduino Uno R3' },
        pins: [],
      },
      {
        id: 'sonar_1',
        type: 'ultrasonic',
        label: 'HC-SR04 Sonar',
        x: 400,
        y: 80,
        rotation: 0,
        properties: { distanceCm: 22 },
        pins: [],
      },
      {
        id: 'oled_1',
        type: 'oled-ssd1306',
        label: 'SSD1306 OLED',
        x: 580,
        y: 80,
        rotation: 0,
        properties: { i2cAddress: '0x3C' },
        pins: [],
      },
      {
        id: 'buzzer_1',
        type: 'buzzer',
        label: 'Piezo Buzzer',
        x: 420,
        y: 260,
        rotation: 0,
        properties: { freq: 1000 },
        pins: [],
      },
      {
        id: 'led_alert',
        type: 'led',
        label: 'Red Warning LED',
        x: 560,
        y: 260,
        rotation: 0,
        properties: { color: 'red', forwardVoltage: 2.0 },
        pins: [],
      },
    ],
    wires: [
      { id: 'w1', fromCompId: 'mcu_1', fromPinId: '5V', toCompId: 'sonar_1', toPinId: 'vcc', color: '#ef4444' },
      { id: 'w2', fromCompId: 'mcu_1', fromPinId: 'GND_1', toCompId: 'sonar_1', toPinId: 'gnd', color: '#0f172a' },
      { id: 'w3', fromCompId: 'mcu_1', fromPinId: 'D9', toCompId: 'sonar_1', toPinId: 'trig', color: '#3b82f6' },
      { id: 'w4', fromCompId: 'mcu_1', fromPinId: 'D8', toCompId: 'sonar_1', toPinId: 'echo', color: '#10b981' },
      { id: 'w5', fromCompId: 'mcu_1', fromPinId: '5V', toCompId: 'oled_1', toPinId: 'vcc', color: '#ef4444' },
      { id: 'w6', fromCompId: 'mcu_1', fromPinId: 'GND_1', toCompId: 'oled_1', toPinId: 'gnd', color: '#0f172a' },
      { id: 'w7', fromCompId: 'mcu_1', fromPinId: 'A4', toCompId: 'oled_1', toPinId: 'sda', color: '#8b5cf6' },
      { id: 'w8', fromCompId: 'mcu_1', fromPinId: 'A5', toCompId: 'oled_1', toPinId: 'scl', color: '#f59e0b' },
      { id: 'w9', fromCompId: 'mcu_1', fromPinId: 'D7', toCompId: 'buzzer_1', toPinId: 'positive', color: '#f97316' },
      { id: 'w10', fromCompId: 'mcu_1', fromPinId: 'GND_TOP', toCompId: 'buzzer_1', toPinId: 'negative', color: '#0f172a' },
      { id: 'w11', fromCompId: 'mcu_1', fromPinId: 'D6', toCompId: 'led_alert', toPinId: 'anode', color: '#ef4444' },
      { id: 'w12', fromCompId: 'led_alert', fromPinId: 'cathode', toCompId: 'mcu_1', toPinId: 'GND_TOP', color: '#0f172a' },
    ],
  },
  {
    id: 'esp32-weather-station',
    name: 'ESP32 IoT Weather Station with DHT22 & OLED',
    category: 'IoT & Microcontrollers',
    description: 'ESP32 reading environmental DHT22 temperature and humidity, publishing data to simulated cloud and 128x64 display.',
    targetMcu: 'esp32',
    code: `// ESP32 IoT Environmental Weather Node
#include <WiFi.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>

#define DHTPIN 4
#define SDA_PIN 21
#define SCL_PIN 22
#define STATUS_LED 2

Adafruit_SSD1306 display(128, 64, &Wire, -1);

void setup() {
  Serial.begin(115200);
  pinMode(STATUS_LED, OUTPUT);
  Wire.begin(SDA_PIN, SCL_PIN);

  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(1);
  display.setCursor(0, 0);
  display.println("ESP32 IoT Station");
  display.println("Connecting WiFi...");
  display.display();

  Serial.println("[ESP32] WiFi Connected: IP 192.168.1.142");
}

void loop() {
  // Read Simulated Temperature & Humidity
  float temp = 24.8 + sin(millis() / 2000.0) * 2.0;
  float hum = 52.0 + cos(millis() / 3000.0) * 5.0;

  // Toggle onboard Blue LED heartbeat
  digitalWrite(STATUS_LED, (millis() / 500) % 2);

  // Serial Monitor Telemetry
  Serial.print("ESP32 Sensor: Temp = ");
  Serial.print(temp);
  Serial.print(" °C | Humidity = ");
  Serial.print(hum);
  Serial.println(" %");

  // OLED Graphic Render
  display.clearDisplay();
  display.setCursor(0, 0);
  display.println("=== ESP32 CLIMATE ===");
  display.setCursor(0, 20);
  display.print("Temp: ");
  display.print(temp, 1);
  display.println(" C");
  display.setCursor(0, 36);
  display.print("Humidity: ");
  display.print(hum, 1);
  display.println(" %");
  display.setCursor(0, 52);
  display.println("WiFi: 192.168.1.142");
  display.display();

  delay(1000);
}`,
    components: [
      {
        id: 'esp32_1',
        type: 'esp32',
        label: 'ESP32 DevKit V1',
        x: 100,
        y: 180,
        rotation: 0,
        properties: { board: 'ESP32 Dev Module', voltage: 3.3 },
        pins: [],
      },
      {
        id: 'dht_1',
        type: 'dht22',
        label: 'DHT22 Sensor',
        x: 400,
        y: 120,
        rotation: 0,
        properties: { temperatureC: 24.8, humidityPct: 52 },
        pins: [],
      },
      {
        id: 'oled_1',
        type: 'oled-ssd1306',
        label: 'SSD1306 OLED',
        x: 560,
        y: 120,
        rotation: 0,
        properties: { i2cAddress: '0x3C' },
        pins: [],
      },
    ],
    wires: [
      { id: 'w1', fromCompId: 'esp32_1', fromPinId: '3V3', toCompId: 'dht_1', toPinId: 'vcc', color: '#ef4444' },
      { id: 'w2', fromCompId: 'esp32_1', fromPinId: 'GND_L', toCompId: 'dht_1', toPinId: 'gnd', color: '#0f172a' },
      { id: 'w3', fromCompId: 'esp32_1', fromPinId: 'GPIO4', toCompId: 'dht_1', toPinId: 'data', color: '#10b981' },
      { id: 'w4', fromCompId: 'esp32_1', fromPinId: '3V3', toCompId: 'oled_1', toPinId: 'vcc', color: '#ef4444' },
      { id: 'w5', fromCompId: 'esp32_1', fromPinId: 'GND_L', toCompId: 'oled_1', toPinId: 'gnd', color: '#0f172a' },
      { id: 'w6', fromCompId: 'esp32_1', fromPinId: 'GPIO21', toCompId: 'oled_1', toPinId: 'sda', color: '#8b5cf6' },
      { id: 'w7', fromCompId: 'esp32_1', fromPinId: 'GPIO22', toCompId: 'oled_1', toPinId: 'scl', color: '#f59e0b' },
    ],
  },
  {
    id: 'servo-sweep-controller',
    name: 'SG90 Micro Servo Sweeper & Angle Controller',
    category: 'Actuators & Motors',
    description: 'Precision angle positioning of SG90 Micro Servo motor using Arduino Servo library with potentiometer manual control.',
    targetMcu: 'arduino-uno',
    code: `// Micro Servo Position & Angle Controller
#include <Servo.h>

Servo myServo;
const int SERVO_PIN = 9;
const int POT_PIN = A0;

void setup() {
  Serial.begin(9600);
  myServo.attach(SERVO_PIN);
  Serial.println("Servo Motor Controller Initialized");
}

void loop() {
  // Read Potentiometer wiper (0-1023)
  int val = analogRead(POT_PIN);

  // Map to Servo Angle (0-180 degrees)
  int angle = map(val, 0, 1023, 0, 180);

  // Command Servo
  myServo.write(angle);

  Serial.print("Pot ADC: ");
  Serial.print(val);
  Serial.print(" -> Servo Angle: ");
  Serial.print(angle);
  Serial.println(" deg");

  delay(20);
}`,
    components: [
      {
        id: 'mcu_1',
        type: 'arduino-uno',
        label: 'Arduino Uno R3',
        x: 100,
        y: 180,
        rotation: 0,
        properties: { board: 'Arduino Uno R3' },
        pins: [],
      },
      {
        id: 'servo_1',
        type: 'servo',
        label: 'SG90 Servo',
        x: 420,
        y: 140,
        rotation: 0,
        properties: { angleDeg: 90 },
        pins: [],
      },
      {
        id: 'pot_1',
        type: 'potentiometer',
        label: '10k Potentiometer',
        x: 580,
        y: 140,
        rotation: 0,
        properties: { valuePct: 50 },
        pins: [],
      },
    ],
    wires: [
      { id: 'w1', fromCompId: 'mcu_1', fromPinId: '5V', toCompId: 'servo_1', toPinId: 'vcc', color: '#ef4444' },
      { id: 'w2', fromCompId: 'mcu_1', fromPinId: 'GND_1', toCompId: 'servo_1', toPinId: 'gnd', color: '#0f172a' },
      { id: 'w3', fromCompId: 'mcu_1', fromPinId: 'D9', toCompId: 'servo_1', toPinId: 'signal', color: '#f97316' },
      { id: 'w4', fromCompId: 'mcu_1', fromPinId: '5V', toCompId: 'pot_1', toPinId: 'vcc', color: '#ef4444' },
      { id: 'w5', fromCompId: 'mcu_1', fromPinId: 'GND_2', toCompId: 'pot_1', toPinId: 'gnd', color: '#0f172a' },
      { id: 'w6', fromCompId: 'mcu_1', fromPinId: 'A0', toCompId: 'pot_1', toPinId: 'wiper', color: '#3b82f6' },
    ],
  },
];
