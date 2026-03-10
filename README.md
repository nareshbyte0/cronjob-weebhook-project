# CRON Job, Mail Notification, and Webhook Service

A comprehensive Node.js application that provides CRON job scheduling, email notifications, and webhook handling capabilities.

## Features

- ⏰ **CRON Job Scheduling**: Schedule and manage recurring tasks using node-cron
- 📧 **Email Notifications**: Send emails via SMTP using nodemailer
- 🔗 **Webhook Support**: Receive and process webhook events
- 🛡️ **Webhook Security**: Optional secret-based authentication
- 📊 **API Endpoints**: RESTful API for managing jobs and sending emails
- 🔄 **Dynamic Job Management**: Create, start, and stop CRON jobs via API

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- SMTP email account (Gmail, Outlook, or any SMTP server)

## Installation

1. Clone or download this repository

2. Install dependencies:
```bash
npm install
```

3. Copy the environment file and configure it:
```bash
copy .env.example .env
```

4. Edit `.env` file with your configuration:
```env
PORT=3000

# Email Configuration (Gmail example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=your-email@gmail.com

# Webhook Configuration
WEBHOOK_SECRET=your-webhook-secret-key

# Optional: Email addresses for notifications
ADMIN_EMAIL=admin@example.com
REPORT_EMAIL=reports@example.com
```

### Gmail Setup

For Gmail, you'll need to:
1. Enable 2-Factor Authentication
2. Generate an App Password: https://myaccount.google.com/apppasswords
3. Use the App Password in `SMTP_PASS`

## Usage

### Start the Server

```bash
npm start
```

The server will start on `http://localhost:3000` (or your configured PORT).

### API Endpoints

#### Health Check
```
GET /health
```
Returns server status and active CRON jobs.

#### Webhook Endpoint
```
POST /api/webhook
Headers:
  x-webhook-secret: your-webhook-secret (optional)
  x-webhook-source: source-name (optional)
Body: JSON payload
```

#### Get Webhook Events
```
GET /api/webhook/events?limit=50
Headers:
  x-webhook-secret: your-webhook-secret
```

#### Get CRON Jobs
```
GET /api/cron/jobs
```

#### Create CRON Job
```
POST /api/cron/jobs
Body:
{
  "name": "my-job",
  "schedule": "0 9 * * *",
  "task": "console.log('Job executed');",
  "options": {
    "timezone": "America/New_York",
    "notifyOnError": true,
    "notificationEmail": "admin@example.com"
  }
}
```

#### Stop CRON Job
```
POST /api/cron/jobs/:name/stop
```

#### Start CRON Job
```
POST /api/cron/jobs/:name/start
```

#### Send Test Email
```
POST /api/mail/test
Body:
{
  "to": "recipient@example.com",
  "subject": "Test Email",
  "message": "This is a test email"
}
```

## CRON Schedule Examples

- `*/5 * * * *` - Every 5 minutes
- `0 * * * *` - Every hour
- `0 9 * * *` - Every day at 9:00 AM
- `0 9 * * 1` - Every Monday at 9:00 AM
- `0 0 1 * *` - First day of every month at midnight
- `*/30 * * * * *` - Every 30 seconds

Use [crontab.guru](https://crontab.guru/) to generate CRON expressions.

## Example Jobs

Example CRON jobs are provided in `jobs/exampleJobs.js`. Uncomment the ones you want to use:

- **Daily Report**: Sends a daily report email at 9 AM
- **Health Check**: Performs health checks every 5 minutes
- **Weekly Summary**: Sends a weekly summary every Monday at 8 AM

## Webhook Examples

### Send Notification via Webhook
```bash
curl -X POST http://localhost:3000/api/webhook \
  -H "Content-Type: application/json" \
  -H "x-webhook-secret: your-webhook-secret" \
  -d '{
    "type": "notification",
    "email": "user@example.com",
    "subject": "Hello",
    "message": "This is a notification"
  }'
```

### Create CRON Job via Webhook
```bash
curl -X POST http://localhost:3000/api/webhook \
  -H "Content-Type: application/json" \
  -H "x-webhook-secret: your-webhook-secret" \
  -d '{
    "type": "cron",
    "action": "create",
    "jobName": "webhook-job",
    "schedule": "0 */2 * * *",
    "task": "console.log(\"Webhook job executed\");"
  }'
```

## Project Structure

```
.
├── index.js                 # Main server file
├── package.json             # Dependencies and scripts
├── .env.example            # Environment variables template
├── services/
│   ├── mailService.js      # Email service
│   └── cronService.js      # CRON job service
├── routes/
│   └── webhookRoutes.js    # Webhook routes
└── jobs/
    └── exampleJobs.js      # Example CRON jobs
```

## Security Notes

- Always use environment variables for sensitive data
- Set a strong `WEBHOOK_SECRET` for production
- Use HTTPS in production
- Consider rate limiting for webhook endpoints
- Validate and sanitize all webhook inputs

## License

ISC

## Contributing

Feel free to submit issues and enhancement requests!

