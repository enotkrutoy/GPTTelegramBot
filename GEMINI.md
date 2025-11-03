
# Project Context
- Tech stack: JavaScript (Node.js), @google/generative-ai, axios, Vercel.
- API Configuration: API keys loaded via environment variables (process.env).
- Conventions: All API calls must include proper error handling (try...catch).

# Task/Issue
The `generateGeminiResponse` function in `src/geminiApi.js` is failing with a 404 Not Found error because it is hardcoding an outdated model name ('gemini-1.5-flash').
The correct model name to use is 'gemini-2.5-flash'.