const handleHistory = async (bot, msg, userId, userLang, translate, getSummarizedConversationHistory, currentModel, logger) => {
  const chatId = msg.chat.id;
  try {
    const summarizedHistory = await getSummarizedConversationHistory(userId, currentModel);
    if (!summarizedHistory) {
      await bot.sendMessage(chatId, translate('no_history', userLang), {parse_mode: 'Markdown'});
      return;
    }
    await bot.sendMessage(chatId, translate('history_intro', userLang) + summarizedHistory, {parse_mode: 'Markdown'});
  } catch (error) {
    logger.error('Error retrieving summarized conversation history:', error);
    await bot.sendMessage(chatId, translate('error_message', userLang), {parse_mode: 'Markdown'});
  }
};

module.exports = handleHistory;
