# GEMINI.md - Sandexa Project Context

## Project Overview
Sandexa is a "Form-as-a-Service" platform that allows users to create and manage contact forms without needing to set up their own backend or SMTP configuration. It follows a GitHub-inspired aesthetic and uses GitHub OAuth for authentication.

### Core Features
- **GitHub OAuth Authentication**: Simplified user onboarding using GitHub.
- **Form Builder**: Users can create forms with various field types (text, email, textarea, number, tel, url).
- **Form Embedding**: A lightweight vanilla JavaScript script (`embed.js`) allows users to embed forms on any website.
- **Notifications**: Supports both Email (via Nodemailer) and Discord Webhook notifications for form submissions.
- **Security**:
    - **Honeypot**: Silent bot detection.
    - **Rate Limiting**: Protects against brute-force and DoS.
    - **Website Restriction**: Optional referer/origin checks to restrict form embedding to specific domains.
- **Dashboard**: A management interface to view forms, manage submissions, and get embed codes.

### Tech Stack
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Authentication**: Passport.js with GitHub Strategy
- **Templating**: EJS (Embedded JavaScript templates)
- **Email**: Nodemailer
- **Session Management**: express-session with connect-mongo for persistent sessions
- **Frontend Assets**: Vanilla JS and CSS (GitHub dark theme style)

---

## Project Structure
- `server.js`: Main entry point.
- `config.js`: Centralized configuration using environment variables.
- `routes/`: Express route handlers.
    - `auth.js`: GitHub OAuth flow.
    - `dashboard.js`: Web-based management interface.
    - `api/form.js`: Core API for form CRUD and public submissions.
- `models/`: Mongoose schemas (`User`, `Form`, `Submission`).
- `public/`: Static assets (CSS, JS, images).
    - `js/embed.js`: The client-side form injection script.
- `utils/`: Shared helper functions and validators.
    - `mailer.js`: Email sending logic.
    - `validators.js`: Input and schema validation.
- `views/`: EJS templates for server-side rendering.

---

## Building and Running

### Prerequisites
- Node.js (>= 18.0.0)
- MongoDB (Local or Atlas)
- GitHub OAuth Application

### Environment Setup
Create a `.env` file based on `.env.example`:
```env
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
GITHUB_CALLBACK_URL=...
SESSION_SECRET=...
MONGODB_URI=...
MAIL_HOST=...
MAIL_PORT=...
MAIL_USER=...
MAIL_PASS=...
PORT=10000
BASE_URL=...
```

### Key Commands
- `npm install`: Install dependencies.
- `npm start`: Minify assets and start the server.
- `npm run dev`: Start the server with `nodemon` for development.
- `npm run minify`: Minify client-side JavaScript (using `scripts/minify.js`).
- `npm run prod`: Start the server in production mode.

---

## Development Conventions

### Code Style
- Use `require` for module imports (CommonJS).
- Follow the existing GitHub-style dark theme for any UI additions.
- Ensure all API endpoints handle CORS appropriately, especially those consumed by `embed.js`.

### Security Practices
- **Input Sanitization**: Always use `sanitizeInput` from `utils/helpers.js` for user-provided data.
- **Authentication**: Use the `ensureAuthenticated` middleware for all dashboard and management routes.
- **Validation**: Use `utils/validators.js` for checking field names, emails, and Discord webhooks.

### Adding New Features
1. **Models**: Update `models/` if data structures change.
2. **API**: Add endpoints in `routes/api/form.js`.
3. **Frontend**: Update `public/js/embed.js` if the embeddable form logic changes.
4. **Minification**: Remember to run `npm run minify` after changing `public/js/embed.js` to update the minified version used in embed codes.
