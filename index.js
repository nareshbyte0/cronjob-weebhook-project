const express = require('express');
const cronService = require('./services/cronService');
const mailService = require('./services/mailService');
const webhookRoutes = require('./routes/webhookRoutes');
const { initializeExampleJobs } = require('./jobs/exampleJobs');

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', webhookRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    cronJobs: cronService.getJobs(),
  });
});

// Get all CRON jobs
app.get('/api/cron/jobs', (req, res) => {
  res.json({
    success: true,
    jobs: cronService.getJobs(),
  });
});

// Create CRON job via API
app.post('/api/cron/jobs', express.json(), (req, res) => {
  try {
    const { name, schedule, task, options } = req.body;

    if (!name || !schedule) {
      return res.status(400).json({
        success: false,
        error: 'Name and schedule are required',
      });
    }

    cronService.scheduleJob(
      name,
      schedule,
      async () => {
        console.log(`Executing job: ${name}`);
        if (task) {
          // In production, use a safer method to execute tasks
          try {
            eval(task);
          } catch (error) {
            console.error(`Error executing task for job ${name}:`, error);
          }
        }
      },
      options || {}
    );

    res.json({
      success: true,
      message: `CRON job "${name}" created successfully`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Stop CRON job via API
app.post('/api/cron/jobs/:name/stop', (req, res) => {
  const stopped = cronService.stopJob(req.params.name);
  
  if (stopped) {
    res.json({
      success: true,
      message: `CRON job "${req.params.name}" stopped`,
    });
  } else {
    res.status(404).json({
      success: false,
      error: `CRON job "${req.params.name}" not found`,
    });
  }
});

// Start CRON job via API
app.post('/api/cron/jobs/:name/start', (req, res) => {
  const started = cronService.startJob(req.params.name);
  
  if (started) {
    res.json({
      success: true,
      message: `CRON job "${req.params.name}" started`,
    });
  } else {
    res.status(404).json({
      success: false,
      error: `CRON job "${req.params.name}" not found`,
    });
  }
});

// Send test email
app.post('/api/mail/test', express.json(), async (req, res) => {
  try {
    const { to, subject, message } = req.body;

    if (!to || !subject || !message) {
      return res.status(400).json({
        success: false,
        error: 'to, subject, and message are required',
      });
    }

    await mailService.sendNotificationEmail(to, subject, message);

    res.json({
      success: true,
      message: 'Test email sent successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'CRON Job, Mail Notification, and Webhook Service',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      webhooks: '/api/webhook',
      cronJobs: '/api/cron/jobs',
      testEmail: '/api/mail/test',
    },
  });
});

// Initialize example jobs (uncomment jobs you want to use in jobs/exampleJobs.js)
initializeExampleJobs();

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📧 Mail service: ${mailService.transporter ? 'Ready' : 'Not configured'}`);
  console.log(`⏰ CRON service: Active`);
  console.log(`🔗 Webhook endpoint: http://localhost:${PORT}/api/webhook\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  cronService.stopAll();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\nSIGINT signal received: closing HTTP server');
  cronService.stopAll();
  process.exit(0);
});

