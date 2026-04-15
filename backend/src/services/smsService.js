const axios = require('axios');
const logger = require('../utils/logger');

const TEXTBELT_URL = process.env.TEXTBELT_URL || 'http://localhost:9090/text';
const ENABLE_SMS = process.env.ENABLE_SMS === 'true';
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER;

// Rate limiting: Track SMS sends
const rateLimiter = {
  sends: [],
  maxPerHour: 50,

  canSend() {
    const oneHourAgo = Date.now() - (60 * 60 * 1000);
    this.sends = this.sends.filter(time => time > oneHourAgo);
    return this.sends.length < this.maxPerHour;
  },

  recordSend() {
    this.sends.push(Date.now());
  }
};

// Initialize Twilio client if credentials are provided
let twilioClient = null;
if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN) {
  try {
    const twilio = require('twilio');
    twilioClient = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
    logger.info('Twilio SMS client initialized');
  } catch (error) {
    logger.warn('Twilio initialization failed, falling back to TextBelt:', error.message);
  }
}

/**
 * Send SMS using Twilio (if configured) or TextBelt (fallback)
 * @param {string} phoneNumber - Recipient phone number
 * @param {string} message - SMS message content
 * @returns {Promise<Object>} Result object with success status
 */
async function sendSMS(phoneNumber, message) {
  // Check if SMS is enabled
  if (!ENABLE_SMS) {
    logger.info('SMS disabled – email only mode');
    return { success: false, disabled: true, message: 'SMS notifications are disabled' };
  }

  // Rate limiting check
  if (!rateLimiter.canSend()) {
    logger.warn('SMS rate limit exceeded');
    return { success: false, rateLimited: true, message: 'SMS rate limit exceeded' };
  }

  // Validate phone number
  if (!phoneNumber || phoneNumber.length < 10) {
    logger.error('Invalid phone number:', phoneNumber);
    return { success: false, error: 'Invalid phone number' };
  }

  // Try Twilio first if available
  if (twilioClient && TWILIO_PHONE_NUMBER) {
    try {
      const result = await twilioClient.messages.create({
        body: message,
        from: TWILIO_PHONE_NUMBER,
        to: phoneNumber
      });

      rateLimiter.recordSend();
      logger.info(`SMS sent via Twilio to ${phoneNumber} (SID: ${result.sid})`);

      return {
        success: true,
        provider: 'twilio',
        sid: result.sid,
        status: result.status
      };
    } catch (error) {
      logger.error('Twilio SMS failed, falling back to TextBelt:', error.message);
      // Fall through to TextBelt
    }
  }

  // Fallback to TextBelt
  try {
    const response = await axios.post(TEXTBELT_URL, {
      number: phoneNumber,
      message: message,
    }, {
      timeout: 5000 // 5 second timeout
    });

    if (response.data.success) {
      rateLimiter.recordSend();
      logger.info(`SMS sent via TextBelt to ${phoneNumber}`);
      return {
        success: true,
        provider: 'textbelt',
        quotaRemaining: response.data.quotaRemaining
      };
    } else {
      logger.error('TextBelt SMS failed:', response.data.error);
      return {
        success: false,
        error: response.data.error || 'TextBelt delivery failed'
      };
    }
  } catch (error) {
    logger.error('Error sending SMS via TextBelt:', error.message);

    // Graceful failure - don't throw, just return error
    return {
      success: false,
      error: error.message,
      fallbackFailed: true
    };
  }
}

/**
 * Get SMS service status
 * @returns {Object} Status information
 */
function getStatus() {
  return {
    enabled: ENABLE_SMS,
    provider: twilioClient ? 'twilio' : 'textbelt',
    twilioConfigured: !!twilioClient,
    rateLimitRemaining: rateLimiter.maxPerHour - rateLimiter.sends.length
  };
}

module.exports = {
  sendSMS,
  getStatus
};