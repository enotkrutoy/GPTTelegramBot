const handleHelp = async (bot, msg, userId, userLang, translate, getAvailableModels, currentModel, logger) => {
  const chatId = msg.chat.id;
  try {
    const availableModels = getAvailableModels();
    const helpMessage = translate('help_message', userLang, {
      models: availableModels.join(', '),
      current_model: currentModel
    });
    await bot.sendMessage(chatId, helpMessage, {parse_mode: 'Markdown'});
    logger.info('Help message sent successfully');
  } catch (error) {
    logger.error('Error sending help message:', error);
  }
};

module.exports = handleHelp;
