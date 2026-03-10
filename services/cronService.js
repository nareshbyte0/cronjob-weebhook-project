const cron = require('node-cron');
const mailService = require('./mailService');

class CronService {
  constructor() {
    this.jobs = [];
  }

  // Schedule a CRON job
  scheduleJob(name, schedule, task, options = {}) {
    try {
      const job = cron.schedule(schedule, async () => {
        console.log(`[${new Date().toISOString()}] Executing CRON job: ${name}`);
        
        try {
          await task();
          console.log(`[${new Date().toISOString()}] CRON job "${name}" completed successfully`);
        } catch (error) {
          console.error(`[${new Date().toISOString()}] CRON job "${name}" failed:`, error);
          
          // Send error notification if enabled
          if (options.notifyOnError && options.notificationEmail) {
            try {
              await mailService.sendNotificationEmail(
                options.notificationEmail,
                `CRON Job Error: ${name}`,
                `The CRON job "${name}" failed with error: ${error.message}\n\nTime: ${new Date().toISOString()}`
              );
            } catch (mailError) {
              console.error('Failed to send error notification:', mailError);
            }
          }
        }
      }, {
        scheduled: options.scheduled !== false,
        timezone: options.timezone || 'UTC',
      });

      this.jobs.push({ name, job, schedule });
      console.log(`CRON job "${name}" scheduled with pattern: ${schedule}`);
      
      return job;
    } catch (error) {
      console.error(`Failed to schedule CRON job "${name}":`, error);
      throw error;
    }
  }

  // Stop a specific job
  stopJob(name) {
    const jobEntry = this.jobs.find(j => j.name === name);
    if (jobEntry) {
      jobEntry.job.stop();
      console.log(`CRON job "${name}" stopped`);
      return true;
    }
    return false;
  }

  // Start a specific job
  startJob(name) {
    const jobEntry = this.jobs.find(j => j.name === name);
    if (jobEntry) {
      jobEntry.job.start();
      console.log(`CRON job "${name}" started`);
      return true;
    }
    return false;
  }

  // Get all scheduled jobs
  getJobs() {
    return this.jobs.map(j => ({
      name: j.name,
      schedule: j.schedule,
      running: j.job.running,
    }));
  }

  // Stop all jobs
  stopAll() {
    this.jobs.forEach(j => j.job.stop());
    console.log('All CRON jobs stopped');
  }
}

module.exports = new CronService();

