import "dotenv/config";
import express from "express";
import OpenAI from "openai";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, configured: Boolean(client) });
});

app.post("/api/chat", async (req, res) => {
  try {
    const messages = Array.isArray(req.body.messages) ? req.body.messages : [];
    if (!messages.length) return res.status(400).json({ error: "No messages supplied." });

    if (!client) {
      return res.json({
        demo: true,
        text: "Demo mode is active. Add your OpenAI API key to .env to enable live AI responses."
      });
    }

    const input = messages
      .filter(m => m && ["user", "assistant"].includes(m.role) && typeof m.content === "string")
      .slice(-20)
      .map(m => ({ role: m.role, content: m.content }));

    const response = await client.responses.create({
      model: "gpt-5.6",
      instructions:
        "You are Nebula, a concise, helpful AI assistant. Prefer clear structure, practical examples, and honest uncertainty. Use Markdown when useful.",
      input
    });

    res.json({ text: response.output_text || "I couldn't generate a response." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "The AI request failed. Check your API key and server logs." });
  }
});

app.listen(port, () => {
  console.log(`Nebula AI running at http://localhost:${port}`);
});