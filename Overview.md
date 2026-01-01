# Sandexa – Project Overview

## Purpose

Sandexa is a web platform that enables users to create contact forms without configuring SMTP. Users authenticate via GitHub OAuth, create forms, obtain embed codes, and receive submissions directly via email. The platform features a modern GitHub-style dark theme.

## Tech Stack

- **Backend:** Node.js + Express.js
- **Database:** MongoDB via Mongoose
- **Authentication:** GitHub OAuth (Passport.js)
- **Email Sending:** Nodemailer
- **Templating:** EJS
- **Frontend:** Vanilla JavaScript for embed, CSS for dark GitHub-style theme

## Key Features

- GitHub login only (no password authentication)
- Dashboard displaying user forms and submissions
- Form creation with configurable fields
- Automatically generated embed code for any website
- Form submissions emailed to form owner using Nodemailer
- Dark theme inspired by GitHub's modern interface
- Optional spam protection (honeypot / rate limiting)
- Clean, responsive interface with mobile-first design

## Project Folder Structure

```
/
├─ package.json                  # Dependencies and scripts
├─ server.js                     # Main server entry
├─ config.js                     # App config (GitHub keys, session secret, mail settings)
├─ routes/
│   ├─ index.js                  # Landing page, login, logout
│   ├─ auth.js                   # GitHub OAuth routes
│   ├─ dashboard.js              # Protected dashboard routes
│   └─ api/
│       └─ form.js               # Form creation, submission API
├─ models/
│   ├─ User.js                   # Users from GitHub
│   ├─ Form.js                   # Form schema (fields, recipient, owner)
│   └─ Submission.js             # Form submissions
├─ auth/
│   └─ github.js                 # Passport GitHub strategy setup
├─ views/
│   ├─ pages/
│   │   ├─ login.ejs             # GitHub login page
│   │   ├─ dashboard.ejs         # User dashboard with forms/submissions
│   │   ├─ index.ejs             # Landing page
│   │   └─ form.ejs              # Form embed page
│   └─ partials/
│       ├─ header.ejs            # Dark-theme header
│       └─ footer.ejs            # Footer
├─ public/
│   ├─ css/
│   │   ├─ main.css              # GitHub dark theme styles
│   │   └─ dashboard.css         # Dashboard-specific styles
│   ├─ js/
│   │   └─ embed.js              # JS for embedding forms on any site
│   └─ images/                   # Logos/icons
├─ utils/
│   ├─ validators.js             # Form field validation helpers
│   └─ helpers.js                # Misc helper functions
└─ README.md                     # Project overview and instructions
```

## Packages Used

- **express** – Web framework
- **mongoose** – MongoDB ODM for data models
- **passport** & **passport-github2** – GitHub OAuth authentication
- **express-session** – Session management for logged-in users
- **nodemailer** – Sending emails for form submissions
- **ejs** – Templating engine for server-rendered pages
- **body-parser** (or built-in Express parser) – Parsing form submissions
- **cors** – Optional, for cross-origin requests to embed forms
- **dotenv** – Optional, if migrating from config.js to environment variables

## User Flow

1. User visits landing page → clicks "Login with GitHub"
2. GitHub OAuth authenticates → user redirected to dashboard
3. In dashboard, user creates a new contact form: sets fields, recipient email
4. Sandexa generates a unique embed code (JS snippet)
5. User pastes snippet into their website → form appears with GitHub-style dark theme
6. Visitors submit the form → Nodemailer sends email to form owner
7. User can view all submissions in dashboard

## Design Notes

- **Theme:** GitHub modern dark, with dark grays, subtle blues, minimal shadows
- **Responsive:** Works on desktop, tablet, and mobile
- **Embed Style:** Inline or iframe option, matches GitHub dark theme, isolated CSS to avoid conflicts
- **Dashboard:** Card-based layout for forms and submissions, modern typography (monospace headings optional for code vibe)

## MVP vs Future Features

### MVP
- GitHub login
- Form creation
- Embed code generation
- Email submissions via Nodemailer
- Dashboard showing forms & submissions

### Future / Optional
- Analytics (submission count, timestamps, charts)
- Spam protection / CAPTCHA / Turnstile
- Webhook integrations (Discord)
- Customizable themes
