// api/proxy.js
export default async function handler(req, res) {
  // 1. Check for the App Secret in the headers
  const incomingSecret = req.headers['x-app-secret'];

  if (!incomingSecret || incomingSecret !== process.env.APP_SECRET) {
    return res.status(401).json({ error: 'Unauthorized: Invalid App Secret' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    res.status(500).json({ error: 'Proxy error' });
  }
}