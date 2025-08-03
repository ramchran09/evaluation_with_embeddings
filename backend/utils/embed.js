// utils/embed.js
const { GoogleGenerativeAI } = require("@google/generative-ai");
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function embedText(text) {
  try {
    const model = genAI.getGenerativeModel({ model: "embedding-001" });

    const result = await model.embedContent({
      content: {
        parts: [{ text: text.replace(/•|\n/g, ' ') }],
      },
    });

    return result.embedding.values;
  } catch (err) {
    console.error("❌ Error in embedText:", err);
    throw err;
  }
}

module.exports = { embedText };
