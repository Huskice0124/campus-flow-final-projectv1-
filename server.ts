import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

// Load environment variables
dotenv.config();

// Lazy-initialize Gemini SDK to prevent crashes on startup if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY integration secret is not defined in the environment. Please configure it in your Secrets settings.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to parse JSON
  app.use(express.json());

  // API endpoint for AI Notes Assistance
  app.post("/api/notes/ai", async (req, res) => {
    try {
      const { noteTitle, noteContent, action } = req.body;
      if (!noteContent || noteContent.trim() === "") {
        return res.status(400).json({ error: "請提供筆記內容才能進行 AI 分析。" });
      }

      const client = getGeminiClient();
      let prompt = "";

      if (action === "summarize") {
        prompt = `您是大學生的專業學習特助。請針對以下這篇名為「${noteTitle || "未命名筆記"}」的課堂/讀書筆記內容，提供一份：
1. 精簡的重點摘要（條列式，重點突出）
2. 3個核心關鍵詞
3. 給學生的複習建議

請用繁體中文（台灣習慣語彙）回覆，排版乾淨、字體親切、適當運用 Markdown 格式。

筆記內容：
${noteContent}`;
      } else if (action === "quiz") {
        prompt = `您是大學生的專業學習特助。請針對以下這篇名為「${noteTitle || "未命名筆記"}」的課堂/讀書筆記內容，設計 3 題「自我檢測題」（包含問題、參考解答與觀念解析），以便學生進行自我小考與複習。

請用繁體中文（台灣習慣語彙）回覆，排版乾淨、適當運用 Markdown 格式，並且在題目與解答之間留有適當的間隔方便閱讀。

筆記內容：
${noteContent}`;
      } else {
        prompt = `您是大學生的專業學習特助。請幫我整理、優化、並結構化這篇名為「${noteTitle || "未命名筆記"}」的筆記。校正錯字，並將雜亂的內容轉為結構段落清晰的讀書要點。

請用繁體中文（台灣習慣語彙）回覆，排版乾淨、適當運用 Markdown 格式。

筆記內容：
${noteContent}`;
      }

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      const resultText = response.text || "無法生成回應內容。";
      res.json({ result: resultText });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ 
        error: error.message || "Gemini AI 處理時發生未知的伺服器錯誤。",
        isConfigError: !process.env.GEMINI_API_KEY 
      });
    }
  });

  // API simulation for iOS Calendar Sync
  app.post("/api/syncios", (req, res) => {
    // Return mock external events to simulate a genuine sync from Native Calendar APIs
    res.json({
      success: true,
      message: "成功同步 iOS 行事曆！",
      syncedAt: new Date().toISOString(),
      eventsAdded: [
        {
          id: "ios-evt-1",
          title: "與小組成員討論需求分析報告",
          source: "iOS 行事曆：林昭妤的行事曆邀約",
          start: "12:30",
          end: "13:30",
          type: "ios"
        },
        {
          id: "ios-evt-2",
          title: "通識分組討論（經濟學）",
          source: "iOS 行事曆：討論會",
          start: "18:30",
          end: "19:30",
          type: "ios"
        }
      ]
    });
  });

  // Vite Integration & Static File Serving
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Campus Flow Server] Running at http://localhost:${PORT}`);
  });
}

startServer();
