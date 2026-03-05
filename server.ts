import express from "express";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import Database from "better-sqlite3";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

const db = new Database("heart_health.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS patients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    age INTEGER,
    sex INTEGER,
    cp INTEGER,
    trestbps INTEGER,
    chol INTEGER,
    fbs INTEGER,
    thalach INTEGER,
    exang INTEGER,
    oldpeak REAL,
    prediction INTEGER,
    probability REAL,
    risk_level TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/predict", async (req, res) => {
    try {
      const data = req.body;
      
      // Use the injected GEMINI_API_KEY directly.
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        console.error("Gemini API key is missing or is the placeholder.");
        return res.status(500).json({ error: "Gemini API key is not configured correctly." });
      }

      const ai = new GoogleGenAI({ apiKey });

      // Use Gemini to act as the advanced ML model with SHAP-like explanations
      const prompt = `
        Act as a highly accurate cardiovascular disease prediction model. 
        Analyze the following patient clinical data:
        - Age: ${data.age}
        - Sex (1=M, 0=F): ${data.sex}
        - Chest Pain Type (0-3): ${data.cp}
        - Resting Blood Pressure: ${data.trestbps}
        - Cholesterol: ${data.chol}
        - Fasting Blood Sugar > 120 mg/dl (1=True, 0=False): ${data.fbs}
        - Max Heart Rate Achieved: ${data.thalach}
        - Exercise Induced Angina (1=Yes, 0=No): ${data.exang}
        - ST Depression (Oldpeak): ${data.oldpeak}

        Based on medical literature and advanced patterns, provide:
        1. Probability of heart disease (0.0 to 1.0).
        2. Risk Level (Low, Medium, High).
        3. Top 3 contributing factors (Explainable AI / SHAP style).
        4. Clinical recommendation.

        Return ONLY a JSON object with this structure:
        {
          "prediction": 0 or 1,
          "probability": number,
          "risk_level": "Low" | "Medium" | "High",
          "factors": ["factor1", "factor2", "factor3"],
          "recommendation": "string"
        }
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });

      const rawResult = JSON.parse(response.text || "{}");
      
      // Ensure result has all required fields with fallbacks
      const result = {
        prediction: typeof rawResult.prediction === 'number' ? rawResult.prediction : 0,
        probability: typeof rawResult.probability === 'number' ? rawResult.probability : 0.1,
        risk_level: rawResult.risk_level || "Low",
        factors: Array.isArray(rawResult.factors) ? rawResult.factors : ["Age", "Lifestyle", "Genetics"],
        recommendation: rawResult.recommendation || "Consult with a healthcare professional for a detailed evaluation."
      };

      // Save to DB
      const stmt = db.prepare(`
        INSERT INTO patients (age, sex, cp, trestbps, chol, fbs, thalach, exang, oldpeak, prediction, probability, risk_level)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      
      stmt.run(
        data.age, data.sex, data.cp, data.trestbps, data.chol, data.fbs, 
        data.thalach, data.exang, data.oldpeak, 
        result.prediction, result.probability, result.risk_level
      );

      res.json(result);
    } catch (error) {
      console.error("Prediction error:", error);
      res.status(500).json({ error: "Failed to process prediction" });
    }
  });

  app.get("/api/history", (req, res) => {
    const rows = db.prepare("SELECT * FROM patients ORDER BY created_at DESC LIMIT 10").all();
    res.json(rows);
  });

  app.get("/api/stats", (req, res) => {
    const stats = db.prepare(`
      SELECT 
        COUNT(*) as total,
        AVG(probability) as avg_prob,
        SUM(CASE WHEN risk_level = 'High' THEN 1 ELSE 0 END) as high_risk_count
      FROM patients
    `).get();
    res.json(stats);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
