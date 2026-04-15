const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs').promises;
const ejs = require('ejs');
const { createTransport } = require('nodemailer');
const logger = require('../utils/logger');
const { BadRequestError } = require('../utils/errors');

class EmailService {
  constructor() {
    // Check if SMTP credentials are provided
    if (!process.env.SMTP_USER) {
      logger.warn('SMTP_USER not provided. Email service will be in MOCK mode.');
      this.transport = {
        verify: async () => {
          logger.info('Mock SMTP Transport verified');
          return true;
        },
        sendMail: async (mailOptions) => {
          logger.info('Mock Email Sent:', {
            to: mailOptions.to,
            subject: mailOptions.subject,
            template: mailOptions.template || 'raw'
          });
          return {
            messageId: `mock-${Date.now()}`,
            response: '250 Mock accept'
          };
        }
      };

      this.templateCache = new Map();
      return;
    }

    // Initialize email transport
    this.transport = createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
      },
      tls: {
        // Do not fail on invalid certs
        rejectUnauthorized: process.env.NODE_ENV === 'production'
      }
    });

    // Cache for compiled templates
    this.templateCache = new Map();

    // Verify connection configuration
    this.verifyConnection();
  }

  /**
   * Verify SMTP connection configuration
   */
  async verifyConnection() {
    try {
      await this.transport.verify();
      logger.info('SMTP Connection verified successfully');
      return true;
    } catch (error) {
      logger.error('SMTP Connection failed:', error);
      return false;
    }
  }

  /**
   * Load and compile an email template
   * @param {string} templateName - Name of the template file (without extension)
   * @returns {Function} Compiled EJS template function
   */
  async getTemplate(templateName) {
    // Check if template is already in cache
    if (this.templateCache.has(templateName)) {
      return this.templateCache.get(templateName);
    }

    try {
      const templatePath = path.join(
        __dirname,
        '..',
        'templates',
        'emails',
        `${templateName}.ejs`
      );

      const templateString = await fs.readFile(templatePath, 'utf-8');
      const compiledTemplate = ejs.compile(templateString, {
        filename: templatePath,
        cache: true
      });

      // Cache the compiled template
      this.templateCache.set(templateName, compiledTemplate);

      return compiledTemplate;
    } catch (error) {
      logger.error(`Failed to load email template: ${templateName}`, error);
      throw new Error(`Failed to load email template: ${templateName}`);
    }
  }

  /**
   * Send an email using a template
   * @param {Object} options - Email options
   * @param {string} options.to - Recipient email address
   * @param {string} options.subject - Email subject
   * @param {string} options.template - Template name (without extension)
   * @param {Object} options.context - Data to pass to the template
   * @param {string} [options.from] - Sender email address
   * @returns {Promise<Object>} Nodemailer send result
   */
  async sendEmail({
    to,
    subject,
    template,
    context = {},
    from = process.env.EMAIL_FROM || 'noreply@logistics-platform.com'
  }) {
    if (!to) {
      throw new BadRequestError('Recipient email address is required');
    }

    if (!template) {
      throw new BadRequestError('Email template is required');
    }

    try {
      // Get the compiled template
      const templateFn = await this.getTemplate(template);

      // Render the email content
      const html = templateFn({
        ...context,
        // Add default context variables
        appName: process.env.APP_NAME || 'Logistics Platform',
        appUrl: process.env.FRONTEND_URL || 'https://logistics-platform.com',
        year: new Date().getFullYear(),
        supportEmail: process.env.SUPPORT_EMAIL || 'support@logistics-platform.com'
      });

      // Send the email
      const info = await this.transport.sendMail({
        from: `"${process.env.EMAIL_SENDER_NAME || 'Logistics Platform'}" <${from}>`,
        to,
        subject,
        html,
        // Generate text version from HTML
        text: html
          .replace(/<[^>]*>/g, '\n') // Replace HTML tags with newlines
          .replace(/\n{3,}/g, '\n\n') // Remove excessive newlines
          .trim()
      });

      logger.info(`Email sent to ${to}`, {
        messageId: info.messageId,
        subject,
        template
      });

      return {
        success: true,
        messageId: info.messageId,
        previewUrl: nodemailer.getTestMessageUrl(info)
      };
    } catch (error) {
      logger.error('Failed to send email', {
        to,
        subject,
        template,
        error: error.message
      });

      throw new Error(`Failed to send email: ${error.message}`);
    }
  }

  /**
   * Send a batch of emails using the same template
   * @param {Object} options - Batch email options
   * @param {string[]} options.recipients - Array of recipient email addresses
   * @param {string} options.subject - Email subject
   * @param {string} options.template - Template name (without extension)
   * @param {Function} [options.getContext] - Function that receives (email, index) and returns context
   * @param {Object} [options.commonContext={}] - Context to be merged with per-recipient context
   * @returns {Promise<Object>} Results of the batch send
   */
  async sendBatchEmails({
    recipients,
    subject,
    template,
    getContext = () => ({}),
    commonContext = {}
  }) {
    if (!Array.isArray(recipients) || recipients.length === 0) {
      throw new BadRequestError('Recipients array is required and cannot be empty');
    }

    const results = {
      total: recipients.length,
      success: 0,
      failed: 0,
      errors: []
    };

    // Process emails in batches to avoid overwhelming the SMTP server
    const BATCH_SIZE = parseInt(process.env.EMAIL_BATCH_SIZE || '10');

    for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
      const batch = recipients.slice(i, i + BATCH_SIZE);
      const batchPromises = batch.map((email, index) =>
        this.sendEmail({
          to: email,
          subject,
          template,
          context: {
            ...commonContext,
            ...(getContext(email, i + index, recipients) || {})
          }
        })
          .then(() => ({
            email,
            success: true
          }))
          .catch(error => ({
            email,
            success: false,
            error: error.message
          }))
      );

      // Wait for the current batch to complete
      const batchResults = await Promise.all(batchPromises);

      // Update overall results
      batchResults.forEach(result => {
        if (result.success) {
          results.success++;
        } else {
          results.failed++;
          results.errors.push({
            email: result.email,
            error: result.error
          });
        }
      });

      // Add a small delay between batches
      if (i + BATCH_SIZE < recipients.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    logger.info(`Batch email completed: ${results.success} sent, ${results.failed} failed`, {
      template,
      total: results.total
    });

    return results;
  }

  /**
   * Send a test email to verify the SMTP configuration
   * @param {string} to - Email address to send the test to
   * @returns {Promise<Object>} Test result
   */
  async sendTestEmail(to) {
    try {
      const result = await this.sendEmail({
        to,
        subject: 'Test Email from Logistics Platform',
        template: 'test-email',
        context: {
          message: 'This is a test email sent from the Logistics Platform.'
        }
      });

      return {
        success: true,
        message: 'Test email sent successfully',
        ...result
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to send test email',
        error: error.message
      };
    }
  }
}

// Create a singleton instance
const emailService = new EmailService();

// Export the service
module.exports = emailService;