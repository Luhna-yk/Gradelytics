// routes/assistant.js: proxies chat requests to Groq so the API key stays on the server
const express = require('express');
const axios = require('axios');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post('/', async (req, res) => {
  try {
    const { systemPrompt, messages } = req.body;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ success: false, message: 'messages are required' });
    }

    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: String(systemPrompt || '').slice(0, 6000) },
          ...messages.slice(-20).map(m => ({
            role: m.role === 'assistant' ? 'assistant' : 'user',
            content: String(m.content).slice(0, 4000),
          })),
        ],
        temperature: 0.7,
        max_tokens: 1024,
      },
      {
        headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
        timeout: 30000,
      }
    );

    res.json({
      success: true,
      reply: response.data.choices?.[0]?.message?.content || '',
    });
  } catch (err) {
    console.error('Assistant error:', err.response?.data || err.message);
    res.status(502).json({
      success: false,
      message: err.response?.data?.error?.message || 'AI service error',
    });
  }
});

module.exports = router;