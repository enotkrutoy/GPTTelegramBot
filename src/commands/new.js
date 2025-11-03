const handleNew = async (bot, msg, userId, userLang, translate, clearConversationHistory, currentModel, logger) => {
  const chatId = msg.chat.id;
  try {
    await clearConversationHistory(userId);
    await bot.sendMessage(chatId, translate('new_conversation', userLang, {model: currentModel}), {parse_mode: 'Markdown'});
    logger.info('New conversation message sent successfully');
  } catch (error) {
    logger.error('Error handling new conversation:', error);
  }
};

module.exports = handleNew;
