# Complete Project Notes - CRON Job, Mail Notification, and Webhook Service

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture & Design](#architecture--design)
3. [Project Structure](#project-structure)
4. [Dependencies & Technologies](#dependencies--technologies)
5. [Configuration](#configuration)
6. [Core Components](#core-components)
7. [API Documentation](#api-documentation)
8. [CRON Jobs Guide](#cron-jobs-guide)
9. [Email Service Guide](#email-service-guide)
10. [Webhook Guide](#webhook-guide)
11. [Usage Examples](#usage-examples)
12. [Error Handling](#error-handling)
13. [Security Considerations](#security-considerations)
14. [Deployment](#deployment)
15. [Troubleshooting](#troubleshooting)
16. [Best Practices](#best-practices)
17. [Future Enhancements](#future-enhancements)

---

## Project Overview

This is a comprehensive Node.js application that integrates three core functionalities:
- **CRON Job Scheduling**: Automated task execution at specified intervals
- **Email Notifications**: SMTP-based email sending service
- **Webhook Handling**: Receive and process webhook events from external services

### Key Features
- ⏰ Schedule and manage recurring tasks with CRON expressions
- 📧 Send formatted email notifications via SMTP
- 🔗 Process webhook events with optional authentication
- 🛡️ Secret-based webhook security
- 📊 RESTful API for all operations
- 🔄 Dynamic CRON job creation, start, and stop
- 📝 Error notifications via email
- 🏥 Health check endpoints
- 🎯 Timezone support for CRON jobs

---

## Architecture & Design

### System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Express Server                       │
│                      (index.js)                        │
└──────────────┬──────────────────────────────────────────┘
               │
    ┌──────────┼──────────┐
    │          │          │
┌───▼───┐ ┌───▼───┐ ┌────▼────┐
│ CRON  │ │ Mail  │ │ Webhook │
│Service│ │Service│ │ Routes  │
└───────┘ └───────┘ └─────────┘
    │          │          │
    │          │          │
┌───▼───┐ ┌───▼───┐ ┌────▼────┐
│ node- │ │nodemailer│ │ Express │
│ cron  │ │         │ │ Router  │
└───────┘ └─────────┘ └─────────┘
```

### Design Patterns
- **Singleton Pattern**: Services (MailService, CronService) are exported as singletons
- **Factory Pattern**: CRON jobs are created via factory methods
- **Middleware Pattern**: Express middleware for webhook authentication
- **Service Layer Pattern**: Separation of business logic from routes

---

## Project Structure

```
CRON Job/
│
├── index.js                    # Main application entry point
├── package.json                # Project dependencies and scripts
├── env.example                 # Environment variables template
├── .gitignore                  # Git ignore rules
├── README.md                   # Quick start guide
├── PROJECT_NOTES.md            # This comprehensive documentation
│
├── services/                   # Core service modules
│   ├── mailService.js          # Email sending service
│   └── cronService.js         # CRON job scheduler service
│
├── routes/                     # API route handlers
│   └── webhookRoutes.js       # Webhook endpoints
│
└── jobs/                       # CRON job definitions
    └── exampleJobs.js          # Example CRON job implementations
```

### File Responsibilities

#### `index.js`
- Express server setup and configuration
- Route registration
- Server startup and graceful shutdown
- Health check endpoint
- CRON job management API endpoints
- Email testing endpoint

#### `services/mailService.js`
- SMTP transporter initialization
- Email sending functionality
- Notification email formatting
- Connection verification

#### `services/cronService.js`
- CRON job scheduling and management
- Job lifecycle (start/stop)
- Error handling and notifications
- Job listing and status

#### `routes/webhookRoutes.js`
- Webhook endpoint handlers
- Secret verification middleware
- Event storage and retrieval
- Webhook type routing (notification, cron, generic)

#### `jobs/exampleJobs.js`
- Pre-configured example CRON jobs
- Job initialization function
- Reference implementations

---

## Dependencies & Technologies

### Core Dependencies

#### `express` (^4.18.2)
- **Purpose**: Web framework for Node.js
- **Usage**: HTTP server, routing, middleware
- **Key Features**: RESTful API, JSON parsing, URL encoding

#### `node-cron` (^3.0.3)
- **Purpose**: Task scheduler for Node.js
- **Usage**: CRON job scheduling and execution
- **Key Features**: 
  - CRON expression parsing
  - Timezone support
  - Job start/stop control
  - Second-level precision

#### `nodemailer` (^6.9.7)
- **Purpose**: Email sending library
- **Usage**: SMTP email transmission
- **Key Features**:
  - Multiple transport methods
  - HTML and text email support
  - Attachment support
  - Connection verification

#### `dotenv` (^16.3.1)
- **Purpose**: Environment variable management
- **Usage**: Load configuration from `.env` file
- **Key Features**: Secure credential management

---

## Configuration

### Environment Variables

Create a `.env` file in the project root (copy from `env.example`):

```env
# Server Configuration
PORT=3000                          # Server port number

# Email Configuration (SMTP)
SMTP_HOST=smtp.gmail.com          # SMTP server hostname
SMTP_PORT=587                     # SMTP server port (587 for TLS, 465 for SSL)
SMTP_USER=your-email@gmail.com    # SMTP username/email
SMTP_PASS=your-app-password       # SMTP password or app password
EMAIL_FROM=your-email@gmail.com   # Default sender email address

# Webhook Configuration
WEBHOOK_SECRET=your-webhook-secret-key  # Secret for webhook authentication

# Optional: Email addresses for notifications
ADMIN_EMAIL=admin@example.com     # Admin email for error notifications
REPORT_EMAIL=reports@example.com # Email for automated reports
```

### SMTP Configuration for Popular Providers

#### Gmail
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password
```
**Setup Steps:**
1. Enable 2-Factor Authentication
2. Go to https://myaccount.google.com/apppasswords
3. Generate an app password for "Mail"
4. Use the 16-character password in `SMTP_PASS`

#### Outlook/Office 365
```env
SMTP_HOST=smtp.office365.com
SMTP_PORT=587
SMTP_USER=your-email@outlook.com
SMTP_PASS=your-password
```

#### Yahoo Mail
```env
SMTP_HOST=smtp.mail.yahoo.com
SMTP_PORT=587
SMTP_USER=your-email@yahoo.com
SMTP_PASS=your-app-password
```

#### Custom SMTP Server
```env
SMTP_HOST=mail.yourdomain.com
SMTP_PORT=587
SMTP_USER=your-email@yourdomain.com
SMTP_PASS=your-password
```

---

## Core Components

### 1. Mail Service (`services/mailService.js`)

#### Class: `MailService`

**Properties:**
- `transporter`: Nodemailer transporter instance

**Methods:**

##### `initializeTransporter()`
- Initializes the SMTP transporter
- Verifies connection configuration
- Handles initialization errors

##### `sendEmail(options)`
- **Parameters:**
  - `options.to` (string): Recipient email address
  - `options.subject` (string): Email subject
  - `options.text` (string): Plain text content
  - `options.html` (string, optional): HTML content
- **Returns:** Promise resolving to `{ success: boolean, messageId: string }`
- **Throws:** Error if transporter not initialized or send fails

##### `sendNotificationEmail(to, subject, message)`
- Convenience method for sending formatted notifications
- **Parameters:**
  - `to` (string): Recipient email
  - `subject` (string): Email subject
  - `message` (string): Message content
- **Returns:** Promise from `sendEmail()`
- **Features:** Auto-generates HTML template with styling

**Usage Example:**
```javascript
const mailService = require('./services/mailService');

await mailService.sendNotificationEmail(
  'user@example.com',
  'Test Notification',
  'This is a test message'
);
```

### 2. CRON Service (`services/cronService.js`)

#### Class: `CronService`

**Properties:**
- `jobs`: Array of scheduled job objects

**Methods:**

##### `scheduleJob(name, schedule, task, options)`
- Schedules a new CRON job
- **Parameters:**
  - `name` (string): Unique job identifier
  - `schedule` (string): CRON expression
  - `task` (function): Async function to execute
  - `options` (object, optional):
    - `scheduled` (boolean): Start immediately (default: true)
    - `timezone` (string): Timezone (default: 'UTC')
    - `notifyOnError` (boolean): Send email on error
    - `notificationEmail` (string): Email for error notifications
- **Returns:** Cron job instance
- **Features:** Automatic error handling and email notifications

##### `stopJob(name)`
- Stops a running job
- **Parameters:** `name` (string): Job name
- **Returns:** boolean (true if stopped, false if not found)

##### `startJob(name)`
- Starts a stopped job
- **Parameters:** `name` (string): Job name
- **Returns:** boolean (true if started, false if not found)

##### `getJobs()`
- Returns array of all jobs with status
- **Returns:** Array of `{ name, schedule, running }`

##### `stopAll()`
- Stops all scheduled jobs
- Used during graceful shutdown

**Usage Example:**
```javascript
const cronService = require('./services/cronService');

cronService.scheduleJob(
  'my-job',
  '0 9 * * *',
  async () => {
    console.log('Job executed!');
  },
  {
    timezone: 'America/New_York',
    notifyOnError: true,
    notificationEmail: 'admin@example.com'
  }
);
```

### 3. Webhook Routes (`routes/webhookRoutes.js`)

#### Middleware: `verifyWebhookSecret`
- Validates webhook secret from headers or query params
- **Header:** `x-webhook-secret`
- **Query Param:** `secret`
- Returns 401 if secret doesn't match

#### Endpoints:

##### `POST /api/webhook`
- Main webhook receiver
- **Headers:**
  - `x-webhook-secret` (optional): Authentication secret
  - `x-webhook-source` (optional): Source identifier
- **Body:** JSON payload
- **Webhook Types:**
  - `notification`: Sends email notification
  - `cron`: Manages CRON jobs
  - `generic`: Default handler

##### `GET /api/webhook/events`
- Retrieve webhook event history
- **Query Params:**
  - `limit` (number): Max events to return (default: 50)
- **Returns:** Array of events

##### `GET /api/webhook/events/:id`
- Get specific webhook event by ID
- **Returns:** Single event object

##### `POST /api/webhook/test`
- Test webhook endpoint connectivity
- **Returns:** Success confirmation with timestamp

---

## API Documentation

### Base URL
```
http://localhost:3000
```

### Endpoints

#### Health Check
```
GET /health
```
**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "uptime": 3600,
  "cronJobs": [
    {
      "name": "daily-report",
      "schedule": "0 9 * * *",
      "running": true
    }
  ]
}
```

#### Root Endpoint
```
GET /
```
**Response:**
```json
{
  "message": "CRON Job, Mail Notification, and Webhook Service",
  "version": "1.0.0",
  "endpoints": {
    "health": "/health",
    "webhooks": "/api/webhook",
    "cronJobs": "/api/cron/jobs",
    "testEmail": "/api/mail/test"
  }
}
```

#### Get All CRON Jobs
```
GET /api/cron/jobs
```
**Response:**
```json
{
  "success": true,
  "jobs": [
    {
      "name": "daily-report",
      "schedule": "0 9 * * *",
      "running": true
    }
  ]
}
```

#### Create CRON Job
```
POST /api/cron/jobs
Content-Type: application/json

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
**Response:**
```json
{
  "success": true,
  "message": "CRON job \"my-job\" created successfully"
}
```

#### Stop CRON Job
```
POST /api/cron/jobs/:name/stop
```
**Response:**
```json
{
  "success": true,
  "message": "CRON job \"my-job\" stopped"
}
```

#### Start CRON Job
```
POST /api/cron/jobs/:name/start
```
**Response:**
```json
{
  "success": true,
  "message": "CRON job \"my-job\" started"
}
```

#### Send Test Email
```
POST /api/mail/test
Content-Type: application/json

{
  "to": "recipient@example.com",
  "subject": "Test Email",
  "message": "This is a test email"
}
```
**Response:**
```json
{
  "success": true,
  "message": "Test email sent successfully"
}
```

#### Webhook Endpoint
```
POST /api/webhook
Content-Type: application/json
x-webhook-secret: your-secret

{
  "type": "notification",
  "email": "user@example.com",
  "subject": "Hello",
  "message": "This is a notification"
}
```
**Response:**
```json
{
  "success": true,
  "message": "Webhook received and processed",
  "eventId": "1704110400000"
}
```

---

## CRON Jobs Guide

### CRON Expression Format

```
* * * * * *
│ │ │ │ │ │
│ │ │ │ │ └─── Day of week (0-7, 0 or 7 = Sunday)
│ │ │ │ └───── Month (1-12)
│ │ │ └─────── Day of month (1-31)
│ │ └───────── Hour (0-23)
│ └─────────── Minute (0-59)
└───────────── Second (0-59) [optional]
```

### Common CRON Patterns

| Pattern | Description | Example |
|---------|-------------|---------|
| `*/5 * * * *` | Every 5 minutes | 12:00, 12:05, 12:10... |
| `0 * * * *` | Every hour | 1:00, 2:00, 3:00... |
| `0 9 * * *` | Daily at 9:00 AM | Every day at 9 AM |
| `0 9 * * 1` | Every Monday at 9:00 AM | Mondays only |
| `0 0 1 * *` | First day of month at midnight | Monthly |
| `0 0 * * 0` | Every Sunday at midnight | Weekly |
| `*/30 * * * * *` | Every 30 seconds | High frequency |
| `0 0 0 * * *` | Every day at midnight | Daily reset |
| `0 9-17 * * 1-5` | Every hour 9 AM-5 PM, Mon-Fri | Business hours |

### CRON Expression Examples

```javascript
// Every minute
'* * * * *'

// Every 15 minutes
'*/15 * * * *'

// Every hour at minute 0
'0 * * * *'

// Every day at 2:30 AM
'30 2 * * *'

// Every Monday at 9:00 AM
'0 9 * * 1'

// First day of every month at midnight
'0 0 1 * *'

// Every weekday (Monday-Friday) at 8:00 AM
'0 8 * * 1-5'

// Every 30 seconds
'*/30 * * * * *'
```

### Creating CRON Jobs

#### Method 1: Via Code
```javascript
const cronService = require('./services/cronService');

cronService.scheduleJob(
  'backup-job',
  '0 2 * * *', // Daily at 2 AM
  async () => {
    // Your backup logic here
    console.log('Backup completed');
  },
  {
    timezone: 'America/New_York',
    notifyOnError: true,
    notificationEmail: 'admin@example.com'
  }
);
```

#### Method 2: Via API
```bash
curl -X POST http://localhost:3000/api/cron/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "name": "api-job",
    "schedule": "0 */2 * * *",
    "task": "console.log(\"API job executed\");"
  }'
```

#### Method 3: Via Webhook
```bash
curl -X POST http://localhost:3000/api/webhook \
  -H "Content-Type: application/json" \
  -H "x-webhook-secret: your-secret" \
  -d '{
    "type": "cron",
    "action": "create",
    "jobName": "webhook-job",
    "schedule": "0 */6 * * *"
  }'
```

### Timezone Support

CRON jobs support timezone configuration:

```javascript
cronService.scheduleJob(
  'timezone-job',
  '0 9 * * *',
  async () => { /* ... */ },
  {
    timezone: 'America/New_York' // EST/EDT
  }
);
```

**Common Timezones:**
- `UTC` - Coordinated Universal Time
- `America/New_York` - Eastern Time
- `America/Chicago` - Central Time
- `America/Denver` - Mountain Time
- `America/Los_Angeles` - Pacific Time
- `Europe/London` - GMT/BST
- `Asia/Tokyo` - JST
- `Asia/Kolkata` - IST

---

## Email Service Guide

### Basic Email Sending

```javascript
const mailService = require('./services/mailService');

// Simple notification
await mailService.sendNotificationEmail(
  'user@example.com',
  'Welcome!',
  'Thank you for joining our service.'
);
```

### Advanced Email with HTML

```javascript
await mailService.sendEmail({
  to: 'user@example.com',
  subject: 'Custom Email',
  text: 'Plain text version',
  html: `
    <div style="font-family: Arial, sans-serif;">
      <h1>Custom HTML Email</h1>
      <p>This is a custom HTML email.</p>
    </div>
  `
});
```

### Email Templates

Create reusable email templates:

```javascript
function createWelcomeEmail(userName) {
  return {
    subject: `Welcome, ${userName}!`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h1>Welcome to Our Service!</h1>
        <p>Hi ${userName},</p>
        <p>Thank you for joining us.</p>
      </div>
    `
  };
}

const email = createWelcomeEmail('John Doe');
await mailService.sendEmail({
  to: 'john@example.com',
  ...email
});
```

### Error Handling

```javascript
try {
  await mailService.sendNotificationEmail(
    'user@example.com',
    'Test',
    'Message'
  );
  console.log('Email sent successfully');
} catch (error) {
  console.error('Failed to send email:', error.message);
  // Handle error (retry, log, etc.)
}
```

### SMTP Connection Verification

The mail service automatically verifies the SMTP connection on startup. Check the console for:
- ✅ `Mail service is ready to send emails` - Success
- ❌ `Mail service configuration error` - Configuration issue

---

## Webhook Guide

### Webhook Types

#### 1. Notification Webhook
Sends an email notification:

```json
{
  "type": "notification",
  "email": "user@example.com",
  "subject": "Alert",
  "message": "Something happened!"
}
```

#### 2. CRON Job Webhook
Manages CRON jobs:

**Create Job:**
```json
{
  "type": "cron",
  "action": "create",
  "jobName": "dynamic-job",
  "schedule": "0 */2 * * *",
  "task": "console.log('Dynamic job');"
}
```

**Stop Job:**
```json
{
  "type": "cron",
  "action": "stop",
  "jobName": "dynamic-job"
}
```

**Start Job:**
```json
{
  "type": "cron",
  "action": "start",
  "jobName": "dynamic-job"
}
```

#### 3. Generic Webhook
Default handler for custom webhooks:

```json
{
  "type": "generic",
  "data": {
    "custom": "payload"
  }
}
```

### Webhook Security

#### Using Secret Header
```bash
curl -X POST http://localhost:3000/api/webhook \
  -H "x-webhook-secret: your-secret-key" \
  -H "Content-Type: application/json" \
  -d '{"type": "notification", ...}'
```

#### Using Query Parameter
```bash
curl -X POST "http://localhost:3000/api/webhook?secret=your-secret-key" \
  -H "Content-Type: application/json" \
  -d '{"type": "notification", ...}'
```

### Webhook Event Storage

Webhook events are stored in memory (for production, use a database):

```javascript
// Events are automatically stored with:
{
  id: "timestamp",
  timestamp: "ISO date",
  source: "x-webhook-source header",
  payload: { /* webhook body */ },
  headers: { /* request headers */ }
}
```

### Retrieving Webhook Events

```bash
# Get recent events
curl -X GET "http://localhost:3000/api/webhook/events?limit=10" \
  -H "x-webhook-secret: your-secret"

# Get specific event
curl -X GET "http://localhost:3000/api/webhook/events/1704110400000" \
  -H "x-webhook-secret: your-secret"
```

---

## Usage Examples

### Example 1: Daily Backup Job

```javascript
const cronService = require('./services/cronService');
const mailService = require('./services/mailService');

cronService.scheduleJob(
  'daily-backup',
  '0 2 * * *', // 2 AM daily
  async () => {
    try {
      // Perform backup
      const backupResult = await performBackup();
      
      // Send success notification
      await mailService.sendNotificationEmail(
        process.env.ADMIN_EMAIL,
        'Daily Backup Completed',
        `Backup completed successfully at ${new Date().toISOString()}`
      );
    } catch (error) {
      console.error('Backup failed:', error);
      throw error; // Will trigger error notification
    }
  },
  {
    timezone: 'America/New_York',
    notifyOnError: true,
    notificationEmail: process.env.ADMIN_EMAIL
  }
);
```

### Example 2: Health Check with Alerting

```javascript
cronService.scheduleJob(
  'health-check',
  '*/5 * * * *', // Every 5 minutes
  async () => {
    const health = await checkSystemHealth();
    
    if (!health.isHealthy) {
      await mailService.sendNotificationEmail(
        process.env.ADMIN_EMAIL,
        'System Health Alert',
        `System health check failed:\n${JSON.stringify(health, null, 2)}`
      );
    }
  }
);
```

### Example 3: Weekly Report

```javascript
cronService.scheduleJob(
  'weekly-report',
  '0 9 * * 1', // Monday at 9 AM
  async () => {
    const report = await generateWeeklyReport();
    
    await mailService.sendEmail({
      to: process.env.REPORT_EMAIL,
      subject: 'Weekly Report',
      html: `
        <h1>Weekly Report</h1>
        <h2>Summary</h2>
        <p>Total Users: ${report.totalUsers}</p>
        <p>New Signups: ${report.newSignups}</p>
        <p>Active Sessions: ${report.activeSessions}</p>
      `
    });
  }
);
```

### Example 4: External Service Webhook Integration

```javascript
// In your external service, send webhook to this app
const axios = require('axios');

await axios.post('http://your-app.com/api/webhook', {
  type: 'notification',
  email: 'user@example.com',
  subject: 'Order Confirmed',
  message: 'Your order #12345 has been confirmed.'
}, {
  headers: {
    'x-webhook-secret': process.env.WEBHOOK_SECRET,
    'x-webhook-source': 'ecommerce-platform'
  }
});
```

---

## Error Handling

### CRON Job Error Handling

CRON jobs automatically catch and handle errors:

```javascript
cronService.scheduleJob(
  'error-prone-job',
  '0 * * * *',
  async () => {
    // If this throws an error, it's automatically caught
    throw new Error('Something went wrong');
  },
  {
    notifyOnError: true,
    notificationEmail: 'admin@example.com'
  }
);
```

**Error Flow:**
1. Error occurs in job execution
2. Error is caught by cronService
3. Error is logged to console
4. If `notifyOnError: true`, email is sent to `notificationEmail`

### Email Error Handling

```javascript
try {
  await mailService.sendNotificationEmail(
    'user@example.com',
    'Test',
    'Message'
  );
} catch (error) {
  if (error.code === 'EAUTH') {
    console.error('Authentication failed - check SMTP credentials');
  } else if (error.code === 'ECONNECTION') {
    console.error('Connection failed - check SMTP host/port');
  } else {
    console.error('Unknown error:', error);
  }
}
```

### Webhook Error Handling

Webhooks return appropriate HTTP status codes:

- `200` - Success
- `400` - Bad request (missing required fields)
- `401` - Unauthorized (invalid secret)
- `500` - Internal server error

```javascript
// Client-side error handling
try {
  const response = await fetch('http://localhost:3000/api/webhook', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-webhook-secret': 'your-secret'
    },
    body: JSON.stringify({ type: 'notification', ... })
  });
  
  if (!response.ok) {
    const error = await response.json();
    console.error('Webhook error:', error);
  }
} catch (error) {
  console.error('Network error:', error);
}
```

---

## Security Considerations

### 1. Environment Variables
- ✅ Never commit `.env` file to version control
- ✅ Use strong, unique secrets
- ✅ Rotate secrets regularly
- ✅ Use different secrets for development/production

### 2. Webhook Security
- ✅ Always set `WEBHOOK_SECRET` in production
- ✅ Use HTTPS for webhook endpoints
- ✅ Validate webhook payloads
- ✅ Implement rate limiting
- ✅ Log all webhook events

### 3. Email Security
- ✅ Use app passwords, not account passwords
- ✅ Enable 2FA on email accounts
- ✅ Validate email addresses
- ✅ Sanitize email content
- ✅ Implement email rate limiting

### 4. CRON Job Security
- ⚠️ **Warning**: Dynamic task execution uses `eval()` - not recommended for production
- ✅ Validate CRON expressions
- ✅ Sanitize job names
- ✅ Implement job execution timeouts
- ✅ Monitor job execution

### 5. API Security
- ✅ Add authentication middleware
- ✅ Implement rate limiting
- ✅ Validate all inputs
- ✅ Use HTTPS in production
- ✅ Add CORS configuration if needed

### Production Security Checklist

- [ ] Set strong `WEBHOOK_SECRET`
- [ ] Use HTTPS/SSL certificates
- [ ] Implement API authentication
- [ ] Add rate limiting
- [ ] Enable request logging
- [ ] Use environment-specific configs
- [ ] Regular security audits
- [ ] Keep dependencies updated

---

## Deployment

### Local Development

```bash
# Install dependencies
npm install

# Create .env file
cp env.example .env
# Edit .env with your configuration

# Start server
npm start
```

### Production Deployment

#### Using PM2 (Recommended)

```bash
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start index.js --name cron-service

# Save PM2 configuration
pm2 save

# Setup PM2 to start on system boot
pm2 startup
```

#### Using Docker

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["node", "index.js"]
```

Build and run:
```bash
docker build -t cron-service .
docker run -d -p 3000:3000 --env-file .env cron-service
```

#### Using Systemd

Create `/etc/systemd/system/cron-service.service`:
```ini
[Unit]
Description=CRON Job Service
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/path/to/app
Environment=NODE_ENV=production
ExecStart=/usr/bin/node index.js
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable cron-service
sudo systemctl start cron-service
```

### Environment-Specific Configuration

**Development:**
```env
NODE_ENV=development
PORT=3000
WEBHOOK_SECRET=dev-secret-key
```

**Production:**
```env
NODE_ENV=production
PORT=80
WEBHOOK_SECRET=strong-production-secret
SMTP_HOST=smtp.production.com
```

---

## Troubleshooting

### Common Issues

#### 1. Email Not Sending

**Symptoms:**
- No email received
- Error: "EAUTH" or "ECONNECTION"

**Solutions:**
- Verify SMTP credentials in `.env`
- Check SMTP host and port
- For Gmail, ensure app password is used (not account password)
- Check firewall/network restrictions
- Verify email address format

**Debug:**
```javascript
// Test email connection
const mailService = require('./services/mailService');
mailService.transporter.verify((error, success) => {
  if (error) {
    console.error('SMTP Error:', error);
  } else {
    console.log('SMTP Ready');
  }
});
```

#### 2. CRON Jobs Not Running

**Symptoms:**
- Jobs not executing at scheduled times
- Jobs showing as not running

**Solutions:**
- Verify CRON expression syntax
- Check timezone settings
- Ensure server time is correct
- Check if job was started: `GET /api/cron/jobs`
- Review server logs for errors

**Debug:**
```javascript
// List all jobs
const cronService = require('./services/cronService');
console.log(cronService.getJobs());
```

#### 3. Webhook Not Receiving Events

**Symptoms:**
- 401 Unauthorized errors
- Events not being processed

**Solutions:**
- Verify `WEBHOOK_SECRET` matches
- Check `x-webhook-secret` header
- Ensure Content-Type is `application/json`
- Check server logs for errors
- Test with `/api/webhook/test` endpoint

**Debug:**
```bash
# Test webhook endpoint
curl -X POST http://localhost:3000/api/webhook/test \
  -H "x-webhook-secret: your-secret" \
  -H "Content-Type: application/json" \
  -d '{"test": true}'
```

#### 4. Server Not Starting

**Symptoms:**
- Port already in use
- Module not found errors

**Solutions:**
- Check if port is already in use: `netstat -ano | findstr :3000`
- Install dependencies: `npm install`
- Check Node.js version: `node --version` (should be v14+)
- Verify all required files exist

#### 5. Memory Issues

**Symptoms:**
- Server crashes
- High memory usage

**Solutions:**
- Webhook events stored in memory - implement database storage
- Limit webhook event history
- Monitor job execution time
- Add memory limits to jobs

---

## Best Practices

### 1. CRON Job Best Practices

✅ **Do:**
- Use descriptive job names
- Handle errors gracefully
- Log job execution
- Set appropriate timezones
- Use error notifications
- Keep jobs idempotent
- Test jobs manually first

❌ **Don't:**
- Create too many frequent jobs
- Use `eval()` for dynamic tasks in production
- Block the event loop
- Ignore errors
- Hardcode schedules

### 2. Email Best Practices

✅ **Do:**
- Use HTML templates
- Include plain text versions
- Test email rendering
- Handle bounces
- Rate limit email sending
- Use proper email headers

❌ **Don't:**
- Send emails in tight loops
- Ignore SMTP errors
- Send sensitive data in emails
- Use account passwords (use app passwords)

### 3. Webhook Best Practices

✅ **Do:**
- Always use secrets in production
- Validate webhook payloads
- Store webhook events (database)
- Implement idempotency
- Add retry logic
- Log all webhook events

❌ **Don't:**
- Trust webhook data without validation
- Process webhooks synchronously (use queues)
- Ignore authentication
- Store sensitive data in logs

### 4. Code Organization

✅ **Do:**
- Keep services modular
- Separate concerns
- Use consistent naming
- Add error handling
- Document complex logic
- Write reusable functions

### 5. Monitoring

✅ **Do:**
- Monitor job execution times
- Track email send success rates
- Log webhook events
- Set up alerts for failures
- Monitor server resources
- Track API usage

---

## Future Enhancements

### Potential Improvements

1. **Database Integration**
   - Store CRON jobs in database
   - Persist webhook events
   - Job execution history
   - Email delivery tracking

2. **Job Queue System**
   - Use Bull or similar for job queues
   - Retry failed jobs
   - Job priority system
   - Job scheduling UI

3. **Authentication & Authorization**
   - JWT-based API authentication
   - Role-based access control
   - User management
   - API key system

4. **Enhanced Email Features**
   - Email templates system
   - Attachment support
   - Email queue
   - Delivery status tracking

5. **Webhook Improvements**
   - Webhook signature verification
   - Webhook retry mechanism
   - Webhook filtering
   - Custom webhook handlers

6. **Monitoring & Analytics**
   - Dashboard for job status
   - Email delivery analytics
   - Webhook event analytics
   - Performance metrics

7. **Testing**
   - Unit tests
   - Integration tests
   - E2E tests
   - Test coverage

8. **Documentation**
   - API documentation (Swagger/OpenAPI)
   - Code comments
   - Architecture diagrams
   - Deployment guides

---

## Additional Resources

### CRON Expression Tools
- [Crontab Guru](https://crontab.guru/) - CRON expression editor
- [Cron Expression Generator](https://www.freeformatter.com/cron-expression-generator-quartz.html)

### Node.js Resources
- [Node.js Documentation](https://nodejs.org/docs/)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [Nodemailer Documentation](https://nodemailer.com/about/)

### SMTP Providers
- [Gmail SMTP Settings](https://support.google.com/a/answer/176600)
- [Outlook SMTP Settings](https://support.microsoft.com/en-us/office/pop-imap-and-smtp-settings-8361e398-8af4-4e97-b147-6c6c4ac95353)

---

## License

ISC

## Support

For issues, questions, or contributions, please refer to the project repository.

---

**Last Updated:** 2024
**Version:** 1.0.0

