const { bot, handleMessage, handleStart, getMessageFromUpdate, updateBotCommands } = require('../src/bot');
const { Redis } = require('@upstash/redis');
const { UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN } = require('../src/config');
const logger = require('../src/logger');

const redis = new Redis({
  url: UPSTASH_REDIS_REST_URL,
  token: UPSTASH_REDIS_REST_TOKEN,
});

module.exports = async (req, res) => {
  logger.info('Received webhook request:', JSON.stringify(req.body));
  try {
    if (req.method === 'POST') {
      const update = req.body;
      logger.info('Processing update:', JSON.stringify(update));
      
      if (update.update_id) {
        const key = `processed:${update.update_id}`;
        const isProcessed = await redis.get(key);
        
        if (!isProcessed) {
          await redis.set(key, 'true', { ex: 86400 });
          
          const message = getMessageFromUpdate(update);
          if (message) {
            logger.info('Handling message:', JSON.stringify(message));
            
            // Проверяем, является ли пользователь новым и обновляем команды бота
            const userId = message.from.id;
            const userKey = `user_commands_updated:${userId}`;
            const commandsUpdated = await redis.get(userKey);

            if (!commandsUpdated) {
              logger.info(`New user or commands not updated for user: ${userId}`);
              await updateBotCommands(userId);
              await redis.set(userKey, 'true', { ex: 31536000 }); // Устанавливаем ключ на 1 год
            }
            
            await handleMessage(update);
            logger.info('Message handled successfully');
          } else {
            logger.info('Update does not contain a valid message');
          }
        } else {
          logger.info('Duplicate update, skipping');
        }
      } else {
        logger.info('Missing update_id, skipping');
      }
    } else {
      logger.info('Received non-POST request');
    }
    res.status(200).send('OK');
  } catch (error) {
    logger.error("Error in webhook handler:", error);
    res.status(200).json({
      error: 'Internal Server Error',
      message: error.message,
      stack: error.stack
    });
  }
};
