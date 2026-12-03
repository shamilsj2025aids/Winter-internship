const openrouter = require('../config/openrouter');

const askAi = async (req, res) => {
  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';

  if (!prompt) {
    return res.status(400).json({ message: 'Prompt is required' });
  }

  try {
    const response = await openrouter.chat.completions.create({
      model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 1000,
    });
    const answer = response.choices?.[0]?.message?.content;

    if (typeof answer !== 'string' || !answer.trim()) {
      throw new Error('OpenRouter returned no answer');
    }

    return res.status(200).json({ answer });
  } catch (error) {
    console.error('AI Error', error.message);
    return res.status(500).json({ message: 'AI Service Failed' });
  }
};

module.exports = { askAi };