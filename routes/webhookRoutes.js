const express = require('express');
const router = express.Router();
const mailService = require('../services/mailService');
const cronService = require('../services/cronService');

// Middleware to verify webhook secret (optional but recommended)
function verifyWebhookSecret(req, res, next) {
  const providedSecret = req.headers['x-webhook-secret'] || req.query.secret;
  const expectedSecret = process.env.WEBHOOK_SECRET;

  if (expectedSecret && providedSecret !== expectedSecret) {
    return res.status(401).json({ error: 'Unauthorized: Invalid webhook secret' });
  }

  next();
}

// Store webhook events (in production, use a database)
const webhookEvents = [];

// Generic webhook endpoint
router.post('/webhook', verifyWebhookSecret, express.json(), async (req, res) => {
  try {
    const event = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      source: req.headers['x-webhook-source'] || 'unknown',
      payload: req.body,
      headers: req.headers,
    };

    webhookEvents.push(event);
    console.log('Webhook received:', event);

    // Process webhook based on type or source
    const webhookType = req.body.type || req.body.event || 'generic';
    
    switch (webhookType) {
      case 'notification':
        await handleNotificationWebhook(req.body);
        break;
      case 'cron':
        await handleCronWebhook(req.body);
        break;
      default:
        await handleGenericWebhook(req.body);
    }

    res.status(200).json({
      success: true,
      message: 'Webhook received and processed',
      eventId: event.id,
    });
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Handle notification webhook
async function handleNotificationWebhook(payload) {
  const { email, subject, message } = payload;
  
  if (email && subject && message) {
    await mailService.sendNotificationEmail(email, subject, message);
    console.log('Notification email sent via webhook');
  } else {
    console.warn('Notification webhook missing required fields');
  }
}

// Handle CRON job webhook
async function handleCronWebhook(payload) {
  const { action, jobName, schedule } = payload;

  switch (action) {
    case 'create':
      if (jobName && schedule) {
        // Create a new CRON job dynamically
        cronService.scheduleJob(
          jobName,
          schedule,
          async () => {
            console.log(`Dynamic CRON job "${jobName}" executed`);
            if (payload.task) {
              // Execute custom task if provided
              eval(payload.task); // In production, use a safer method
            }
          }
        );
        console.log(`CRON job "${jobName}" created via webhook`);
      }
      break;
    case 'stop':
      cronService.stopJob(jobName);
      break;
    case 'start':
      cronService.startJob(jobName);
      break;
    default:
      console.warn('Unknown CRON action:', action);
  }
}

// Handle generic webhook
async function handleGenericWebhook(payload) {
  console.log('Processing generic webhook:', payload);
  // Add your custom webhook processing logic here
}

// Get webhook events
router.get('/webhook/events', verifyWebhookSecret, (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  const events = webhookEvents.slice(-limit).reverse();
  
  res.json({
    success: true,
    count: events.length,
    events: events,
  });
});

// Get webhook event by ID
router.get('/webhook/events/:id', verifyWebhookSecret, (req, res) => {
  const event = webhookEvents.find(e => e.id === req.params.id);
  
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }
  
  res.json({
    success: true,
    event: event,
  });
});

// Test webhook endpoint
router.post('/webhook/test', verifyWebhookSecret, express.json(), (req, res) => {
  res.json({
    success: true,
    message: 'Webhook endpoint is working',
    timestamp: new Date().toISOString(),
    receivedData: req.body,
  });
});

module.exports = router;

