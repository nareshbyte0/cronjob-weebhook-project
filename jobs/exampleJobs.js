const cronService = require('../services/cronService');
const mailService = require('../services/mailService');

// Example: Daily report at 9 AM
function setupDailyReportJob() {
  cronService.scheduleJob(
    'daily-report',
    '0 9 * * *', // Every day at 9:00 AM
    async () => {
      console.log('Generating daily report...');
      // Your daily report logic here
      const reportData = {
        date: new Date().toISOString(),
        status: 'All systems operational',
        metrics: {
          uptime: '99.9%',
          requests: 1234,
        },
      };

      // Send report via email
      if (process.env.REPORT_EMAIL) {
        await mailService.sendNotificationEmail(
          process.env.REPORT_EMAIL,
          'Daily Report',
          `Daily Report for ${new Date().toLocaleDateString()}\n\n${JSON.stringify(reportData, null, 2)}`
        );
      }
    },
    {
      timezone: 'America/New_York',
      notifyOnError: true,
      notificationEmail: process.env.ADMIN_EMAIL,
    }
  );
}

// Example: Health check every 5 minutes
function setupHealthCheckJob() {
  cronService.scheduleJob(
    'health-check',
    '*/5 * * * *', // Every 5 minutes
    async () => {
      console.log('Performing health check...');
      // Your health check logic here
      const healthStatus = {
        timestamp: new Date().toISOString(),
        status: 'healthy',
        services: {
          database: 'connected',
          api: 'operational',
          cache: 'operational',
        },
      };
      console.log('Health check result:', healthStatus);
    }
  );
}

// Example: Weekly summary every Monday at 8 AM
function setupWeeklySummaryJob() {
  cronService.scheduleJob(
    'weekly-summary',
    '0 8 * * 1', // Every Monday at 8:00 AM
    async () => {
      console.log('Generating weekly summary...');
      // Your weekly summary logic here
      const summary = {
        week: new Date().toISOString(),
        totalRequests: 10000,
        averageResponseTime: '120ms',
        topEvents: ['user_login', 'data_export', 'report_generation'],
      };

      if (process.env.REPORT_EMAIL) {
        await mailService.sendNotificationEmail(
          process.env.REPORT_EMAIL,
          'Weekly Summary Report',
          `Weekly Summary for the week of ${new Date().toLocaleDateString()}\n\n${JSON.stringify(summary, null, 2)}`
        );
      }
    },
    {
      notifyOnError: true,
      notificationEmail: process.env.ADMIN_EMAIL,
    }
  );
}

// Initialize all example jobs
function initializeExampleJobs() {
  console.log('Initializing example CRON jobs...');
  
  // Uncomment the jobs you want to use
  // setupDailyReportJob();
  // setupHealthCheckJob();
  // setupWeeklySummaryJob();
  
  console.log('Example jobs initialized. Uncomment in exampleJobs.js to activate them.');
}

module.exports = {
  setupDailyReportJob,
  setupHealthCheckJob,
  setupWeeklySummaryJob,
  initializeExampleJobs,
};

