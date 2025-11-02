const fs = require('fs');
const path = require('path');
const { Redis } = require('@upstash/redis');
const logger = require('./logger');
const { getUserLanguage, setUserLanguage } = require('./redis'); // Import from redis.js

const localesDir = path.join(__dirname, '..', 'locales');

const defaultLanguage = 'en';
const supportedLanguages = ['en', 'zh-cn', 'zh-hant', 'ja', 'es', 'fr', 'ru', 'de'];

let translations = {};

// Load all language files
supportedLanguages.forEach(lang => {
  const filePath = path.join(__dirname, '..', 'locales', `${lang}.json`);
  translations[lang] = JSON.parse(fs.readFileSync(filePath, 'utf8'));
});

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});



function translate(key, language, params = {}) {
  let text = translations[language]?.[key] || translations[defaultLanguage][key] || key;
  
  // Replace parameters
  Object.keys(params).forEach(param => {
    text = text.replace(`{${param}}`, params[param]);
  });
  
  return text;
}

const commandKeys = ['start', 'new', 'history', 'help', 'switchmodel', 'img', 'language'];

async function getLocalizedCommands(userId) {
  const userLang = await getUserLanguage(userId);
  return commandKeys.map(key => ({
    command: key,
    description: translate(`cmd_${key}`, userLang)
  }));
}

    module.exports = {
  translate,
  supportedLanguages,
  getLocalizedCommands,
  getUserLanguage,
  setUserLanguage
};
