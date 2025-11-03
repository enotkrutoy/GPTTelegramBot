const { GoogleGenerativeAI } = require("@google/generative-ai");
const { GEMINI_API_KEY, GEMINI_ENDPOINT, SYSTEM_INIT_MESSAGE, SYSTEM_INIT_MESSAGE_ROLE } = require('./config');

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY, GEMINI_ENDPOINT);

async function generateGeminiResponse(prompt, conversationHistory, model, maxTokens = 0) {
  try {
    // Для повышения точности при генерации длинных ответов, используем 'gemini-2.5-pro' если maxTokens превышает 500.
    // Используем 'gemini-2.5-flash' в качестве запасного варианта, если модель не определена или пуста.
    let effectiveModel = model || 'gemini-2.5-flash';
    if (maxTokens > 500) {
      effectiveModel = 'gemini-2.5-pro';
    }
    const geminiModel = genAI.getGenerativeModel({ model: effectiveModel });

    const chat = geminiModel.startChat({
      history: [
        {
          role: SYSTEM_INIT_MESSAGE_ROLE === 'system' ? 'user' : SYSTEM_INIT_MESSAGE_ROLE,
          parts: [{ text: SYSTEM_INIT_MESSAGE }],
        },
        ...conversationHistory.map(msg => ({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }],
        })),
      ],
    });

    const result = await chat.sendMessage(prompt);
    const response = result.response;
    return response.text();
  } catch (error) {
    console.error('Error in generateGeminiResponse:', error);
    throw new Error(`Failed to generate Gemini response: ${error.message}`);
  }
}

module.exports = { generateGeminiResponse };
