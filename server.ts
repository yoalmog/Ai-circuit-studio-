import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set in the environment variables.");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Health Check
app.get("/api/health", (req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// 1. Generate Circuit from Natural Language Prompt
app.post("/api/circuit/generate", async (req: Request, res: Response) => {
  try {
    const { prompt, targetMcu = "arduino-uno" } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are a world-class electrical engineer, embedded systems developer, and circuit designer for Tinkered Circuits AI.
Your task is to take a natural language description of an electronic project and generate:
1. An optimal list of components with logical coordinates (x: 50-800, y: 50-600), rotation, and properties.
2. Complete, accurate pin-to-pin wiring netlist with proper wire colors (e.g., red for 5V/VCC, black for GND, blue/green/yellow for signals, orange for PWM).
3. Production-quality, error-free Arduino/ESP32 C++ code with setup(), loop(), proper pin definitions, comments, and sensor/actuator logic.
4. Clear explanation of circuit operation and safety notes (e.g. current-limiting resistors for LEDs).
5. Comprehensive Bill of Materials (BOM) with designators, estimated pricing, and part specs.

Supported Component Types:
- Microcontrollers: "arduino-uno", "esp32", "pico", "attiny85"
- Passives & Power: "breadboard", "resistor" (property: value e.g. "220", "10k"), "capacitor" (property: value e.g. "100nF", "10uF"), "potentiometer", "photoresistor", "pushbutton", "switch", "battery-9v", "battery-aa4", "usb-power", "transistor-npn", "diode"
- Actuators: "led" (property: color e.g. "red", "green", "blue", "yellow"), "rgb-led", "neopixel-ring", "servo", "buzzer", "relay"
- Displays: "oled-ssd1306" (I2C: SDA, SCL, VCC, GND), "lcd1602" (I2C)
- Sensors: "ultrasonic" (VCC, TRIG, ECHO, GND), "dht22" (VCC, DATA, NC, GND), "pir" (VCC, OUT, GND)

Pin Naming Conventions:
- arduino-uno: D0..D13 (PWM on D3, D5, D6, D9, D10, D11), A0..A5 (A4=SDA, A5=SCL), 5V, 3V3, GND, VIN, RESET
- esp32: GPIO2, GPIO4, GPIO5, GPIO12, GPIO13, GPIO14, GPIO15, GPIO16, GPIO17, GPIO18, GPIO19, GPIO21 (SDA), GPIO22 (SCL), GPIO23, GPIO25, GPIO26, GPIO27, GPIO32, GPIO33, GPIO34, GPIO35, 3V3, 5V, GND
- led: anode, cathode
- rgb-led: red, cathode, green, blue
- resistor: pin1, pin2
- potentiometer: vcc, wiper, gnd
- photoresistor: pin1, pin2
- pushbutton: pin1, pin2
- servo: gnd, vcc, signal
- buzzer: positive, negative
- relay: vcc, gnd, in, no, com, nc
- oled-ssd1306: vcc, gnd, scl, sda
- ultrasonic: vcc, trig, echo, gnd
- dht22: vcc, data, gnd
- pir: vcc, out, gnd
- battery-9v: positive, negative
- breadboard: rail_pos_top, rail_neg_top, rail_pos_bot, rail_neg_bot

Always ensure:
- LEDs have a 220 or 330 ohm resistor in series with the MCU pin or GND to prevent overcurrent.
- VCC and GND are connected properly.
- Coordinates place the MCU on the left or center (e.g. x: 120, y: 220) and sensors/actuators nicely arranged around it without overlapping.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Project Idea: "${prompt}". Primary Microcontroller: ${targetMcu}. Generate complete circuit, wiring netlist, C++ sketch, BOM, and explanation.`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            targetMcu: { type: Type.STRING },
            components: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  type: { type: Type.STRING },
                  label: { type: Type.STRING },
                  x: { type: Type.NUMBER },
                  y: { type: Type.NUMBER },
                  rotation: { type: Type.NUMBER },
                  properties: {
                    type: Type.OBJECT,
                    properties: {
                      value: { type: Type.STRING },
                      color: { type: Type.STRING },
                      resistance: { type: Type.NUMBER },
                    },
                  },
                },
                required: ["id", "type", "label", "x", "y"],
              },
            },
            wires: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  fromCompId: { type: Type.STRING },
                  fromPinId: { type: Type.STRING },
                  toCompId: { type: Type.STRING },
                  toPinId: { type: Type.STRING },
                  color: { type: Type.STRING },
                },
                required: ["id", "fromCompId", "fromPinId", "toCompId", "toPinId", "color"],
              },
            },
            code: { type: Type.STRING },
            explanation: { type: Type.STRING },
            bom: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  designator: { type: Type.STRING },
                  name: { type: Type.STRING },
                  category: { type: Type.STRING },
                  description: { type: Type.STRING },
                  package: { type: Type.STRING },
                  qty: { type: Type.NUMBER },
                  unitCost: { type: Type.NUMBER },
                  supplierUrl: { type: Type.STRING },
                  partNumber: { type: Type.STRING },
                },
                required: ["designator", "name", "qty", "unitCost"],
              },
            },
          },
          required: ["title", "description", "components", "wires", "code", "explanation", "bom"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("Error generating circuit:", error);
    return res.status(500).json({ error: error.message || "Failed to generate circuit" });
  }
});

// 2. AI Electrical Rule Check (ERC) & Circuit Debugger
app.post("/api/circuit/debug", async (req: Request, res: Response) => {
  try {
    const { components, wires, code } = req.body;
    const ai = getGeminiClient();

    const prompt = `Analyze this electronic circuit and firmware for electrical errors, design defects, and safety issues:
Components: ${JSON.stringify(components, null, 2)}
Wires: ${JSON.stringify(wires, null, 2)}
Firmware Code:
\`\`\`cpp
${code || "// No code provided"}
\`\`\`

Check for:
1. Missing current-limiting resistors on LEDs or diodes (burning out hazard).
2. Short circuits (VCC directly connected to GND).
3. Floating digital inputs (missing pull-up/pull-down resistors).
4. Voltage level incompatibilities (e.g. 5V logic feeding into 3.3V ESP32 GPIO pins).
5. Unpowered components (missing VCC or GND connections).
6. Code-circuit mismatches (e.g., code writes to pin D9, but wire is plugged into D8; or digitalRead used on unconfigured pin).
7. Missing decoupling capacitors or high current draw through MCU IO pins.

Provide:
- Overall health score (0-100)
- Array of identified issues with severity ('critical' | 'warning' | 'info'), affected components/pins, root cause explanation, and actionable fix instructions.
- Auto-fix suggestions (suggested wire updates, component property changes, or new resistor insertions).
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            healthScore: { type: Type.NUMBER },
            statusSummary: { type: Type.STRING },
            issues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  severity: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  affectedComponentIds: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  fixRecommendation: { type: Type.STRING },
                },
                required: ["severity", "title", "description", "fixRecommendation"],
              },
            },
            powerAnalysis: {
              type: Type.OBJECT,
              properties: {
                totalEstimatedCurrentMa: { type: Type.NUMBER },
                isSafeForUsb: { type: Type.BOOLEAN },
                notes: { type: Type.STRING },
              },
            },
            fixedCode: { type: Type.STRING },
          },
          required: ["healthScore", "statusSummary", "issues"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("Error debugging circuit:", error);
    return res.status(500).json({ error: error.message || "Failed to analyze circuit" });
  }
});

// 3. AI Layout & Signal Integrity Optimizer
app.post("/api/circuit/optimize", async (req: Request, res: Response) => {
  try {
    const { components, wires } = req.body;
    const ai = getGeminiClient();

    const prompt = `Optimize the 2D layout and wire routing of this circuit to improve visual readability, minimize wire crossings, reduce trace length, and group high-speed / I2C / power buses logically.
Current Components: ${JSON.stringify(components, null, 2)}
Current Wires: ${JSON.stringify(wires, null, 2)}

Provide optimized (x, y) coordinates for each component (within x: 60-850, y: 60-600) and suggested wire color standards (Red=Power, Black=GND, Yellow=I2C SCL, Blue=I2C SDA, Green=Sensors/Digital, Orange=PWM).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            optimizedComponents: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  x: { type: Type.NUMBER },
                  y: { type: Type.NUMBER },
                  rotation: { type: Type.NUMBER },
                },
                required: ["id", "x", "y"],
              },
            },
            optimizedWires: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  color: { type: Type.STRING },
                },
                required: ["id", "color"],
              },
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ["summary", "optimizedComponents"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("Error optimizing layout:", error);
    return res.status(500).json({ error: error.message || "Failed to optimize layout" });
  }
});

// 4. AI Electronics Engineer Assistant Chat
app.post("/api/circuit/chat", async (req: Request, res: Response) => {
  try {
    const { messages, circuitContext } = req.body;
    const ai = getGeminiClient();

    const systemInstruction = `You are the Tinkered Circuits AI Engineering Copilot.
You assist developers, students, and engineers in designing, testing, and debugging electronic circuits, microcontrollers (Arduino, ESP32, Raspberry Pi Pico), C++ / Python firmware, and hardware prototyping.
Context:
Active Components: ${JSON.stringify(circuitContext?.components?.map((c: any) => ({ id: c.id, type: c.type, label: c.label })) || [])}
Total Wires: ${circuitContext?.wires?.length || 0}
MCU Code:
\`\`\`cpp
${circuitContext?.code || "// No code"}
\`\`\`

Give concise, practical, highly accurate electrical engineering advice. Include exact pin calculations, Ohm's law formulas, pull-up recommendations, or code snippets when relevant.`;

    const chat = ai.chats.create({
      model: "gemini-3.7-flash",
      config: {
        systemInstruction,
      },
    });

    // Format conversation history
    const lastUserMessage = messages[messages.length - 1]?.content || "Hello!";
    const response = await chat.sendMessage({
      message: lastUserMessage,
    });

    return res.json({ success: true, reply: response.text });
  } catch (error: any) {
    console.error("Error in circuit chat:", error);
    return res.status(500).json({ error: error.message || "Failed to process chat message" });
  }
});

// Vite Middleware for Dev and Static for Production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Tinkered Circuits Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
