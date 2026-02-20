export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Verify app secret
  const appSecret = req.headers["x-app-secret"];
  if (appSecret !== process.env.APP_SECRET) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  // Check if user is using their own API key
  const userApiKey = req.headers["authorization"];
  const apiKey = userApiKey || `Bearer ${process.env.OPENAI_API_KEY}`;

  try {
    // Forward to OpenAI (handles both text and vision requests automatically)
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: apiKey,
      },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();
    
    // Return response
    res.status(response.status).json(data);
  } catch (error) {
    console.error("Proxy error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}