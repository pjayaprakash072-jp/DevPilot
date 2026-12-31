const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

async function test() {
  console.time("Gemini");

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: "explain node event loop in small with clear diagram",
    config: {
      maxOutputTokens: 4096,
      thinkingConfig: {
        thinkingLevel: "MINIMAL"
      }
    }
  });

  console.timeEnd("Gemini");
  console.log(response.text);
}

test().catch(console.error);