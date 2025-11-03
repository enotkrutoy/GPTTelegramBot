const handleStart = async (bot, msg, userId, userLang, translate, currentModel, logger) => {
  const chatId = msg.chat.id;
  try {
    await bot.sendMessage(chatId, translate('welcome', userLang, {model: currentModel}), {parse_mode: 'Markdown'});
    logger.info('Start message sent successfully');
  } catch (error) {
    logger.error('Error sending start message:', error);
  }
};

module.exports = handleStart;
