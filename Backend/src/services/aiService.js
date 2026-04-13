import fetch from "node-fetch";

export const runAI = async (prompt) => {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:5173", // optional
        "X-Title": "FlowForge AI" // optional
      },
      body: JSON.stringify({
        model: "deepseek/deepseek-chat", // 🔥 YOUR MODEL
        messages: [
          { role: "user", content: prompt }
        ]
      })
    });

    const data = await response.json();

    // 🔥 IMPORTANT: extract correctly
    console.log(data);
    console.log("API KEY:", process.env.OPENROUTER_API_KEY);
    return data.choices?.[0]?.message?.content || "No response";

  } catch (error) {
    console.error("DeepSeek Error:", error);
    return "Error generating response";
  }
};