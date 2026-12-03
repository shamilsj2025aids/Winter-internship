const openai = require("openai");
const openrouter = new openai({
    baseURL:"https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
})

module.exports = openrouter;