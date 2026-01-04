# Sandexa AI Coding Instructions

## Project Overview

Sandexa is a contact form SaaS platform that lets users create embeddable forms without SMTP configuration. Users authenticate via GitHub OAuth, create forms, get embed codes, and receive submissions via email.

**Tech Stack:** Node.js + Express, MongoDB (Mongoose), Passport GitHub OAuth, Nodemailer, EJS templating, Vanilla JS frontend.

---

## Architecture & Data Flow

### Key Components

-   **Authentication:** GitHub OAuth via [auth/github.js](auth/github.js) (Passport strategy)
-   **Models:** [models/User.js](models/User.js), [models/Form.js](models/Form.js), [models/Submission.js](models/Submission.js) (all Mongoose)
-   **API Routes:** [routes/api/form.js](routes/api/form.js) handles form CRUD, submission processing
-   **Protected Routes:** [routes/dashboard.js](routes/dashboard.js) requires `ensureAuthenticated` middleware
-   **Email Service:** [utils/mailer.js](utils/mailer.js) sends submissions & verification emails via Nodemailer

### User Flow

1. User logs in via GitHub OAuth (creates/updates User record)
2. Dashboard displays user's forms & submission counts
3. User creates form → assigns fields, recipient email → generates unique `formId`
4. Frontend provides embed code (script tag with form ID)
5. Embed executed on external site → POST to `/api/form/submit/{formId}`
6. Submission stored in DB → email sent to recipient

### Critical Constraints

-   **Form Limit:** Users capped at 3 forms (checked in [routes/api/form.js](routes/api/form.js#L60))
-   **Rate Limiting:** Form submissions limited to 10 requests/minute; general routes 100/15min ([server.js](server.js#L58))
-   **Email Validation:** Recipient emails validated via `isValidEmail()` in [utils/validators.js](utils/validators.js)
-   **CORS:** Enabled on `/api/*` routes to allow cross-domain form embeds

---

## Key Patterns & Conventions

### Authentication & Authorization

-   Passport middleware serializes User `_id` in session (stored in MongoDB via connect-mongo)
-   Protected routes use `ensureAuthenticated` helper from [utils/helpers.js](utils/helpers.js)
-   No password auth—GitHub OAuth only

### Form & Field Structure

```javascript
// Form schema (Form.js): owner (User ref), name, fields[], recipientEmail, formId (unique)
// Field schema: name, type (text|email|textarea|number|tel|url), label, placeholder, required, order
```

-   Fields are stored as an array of subdocuments, not separate records
-   `formId` is a unique slug-like identifier generated via `generateFormId()` helper

### Request Validation

-   Input validation in [utils/validators.js](utils/validators.js): `validateSubmission()`, `validateFormFields()`, `isValidEmail()`
-   Client IP captured via `getClientIP()` for spam tracking
-   Honeypot & Turnstile CAPTCHA integration on contact form (optional)

### Email Handling

-   Nodemailer transporter configured once in [mailer.js](mailer.js)
-   Two main functions: `sendVerificationEmail()` (email verification), `sendSubmissionEmail()` (form submissions)
-   HTML email templates use GitHub-style dark theme colors (#58a6ff, #238636)

### Environment Configuration

-   [config.js](config.js) loads settings from environment variables or defaults
-   Key vars: `GITHUB_CLIENT_ID/SECRET`, `MONGODB_URI`, `MAIL_HOST/PORT/USER/PASS`, `TURNSTILE_SITE_KEY/SECRET`
-   Production uses `NODE_ENV=production`; set `trust proxy` for reverse proxies (Render, Heroku)

---

## Important Workflows

### Debugging & Testing

```bash
npm run dev           # Watch mode (nodemon)
npm start            # Production
npm test             # No tests configured; consider adding Jest/Mocha
```

### Common Tasks

-   **Add form field type:** Update `type` enum in [Form.js](models/Form.js#L11), add validation in [validators.js](utils/validators.js)
-   **Add dashboard route:** Protected routes use `ensureAuthenticated` middleware in [dashboard.js](routes/dashboard.js)
-   **Send new email:** Add function to [mailer.js](utils/mailer.js), call in route
-   **Database queries:** Use Mongoose `.lean()` for read-only queries (dashboard forms listing)
-   **API responses:** JSON responses include `{ error: '...' }` on failure, data on success

### Submission Flow (Important!)

1. Embed JS ([public/js/embed.js](public/js/embed.js)) posts to `/api/form/submit/{formId}`
2. Route finds Form by `formId`, validates data against schema
3. Creates Submission document with `form` ref, `data` (Map of field values), `ipAddress`, `userAgent`
4. Sends email via `sendSubmissionEmail()`
5. Returns `{ success: true }` or `{ error: '...' }`

---

## Critical Files by Function

-   **Server setup:** [server.js](server.js) - middleware, session store, rate limits, MongoDB connection
-   **Routes:** [routes/index.js](routes/index.js) (public), [routes/dashboard.js](routes/dashboard.js) (protected), [routes/api/form.js](routes/api/form.js) (API)
-   **Models:** All in [models/](models/) - single Mongoose schemas (no separate controller layer)
-   **Helpers:** [utils/helpers.js](utils/helpers.js) - `ensureAuthenticated`, `generateFormId()`, `getClientIP()`, `sanitizeInput()`
-   **Views:** [views/pages/](views/pages/) - dashboard, form, login, etc. (EJS templates with partials)
-   **Styles:** [public/css/](public/css/) - main.css (dark theme), dashboard.css (grid layout)

---

## Coding Style & Guardrails

-   Use `const` for modules/variables (no `var`)
-   Async/await preferred over callbacks; include error handlers
-   Input sanitization via `sanitizeInput()` for user-submitted data
-   Always validate email format & form fields before DB operations
-   Lean queries for large data fetches (dashboard); populate refs when relationships needed
-   Middleware chains: body-parser → session → passport → CORS → routes
-   EJS templates use `<%- %>` for unsafe HTML (email templates), `<%= %>` for escaped content

---

## Common Gotchas

1. **MongoDB connection errors don't halt server** - app continues running; check logs
2. **Form limit enforced in API only** - ensure client-side validation matches backend
3. **Embed script is public** - no auth needed for form submission (protected by rate limits + honeypot)
4. **Email subjects/bodies are templates** - update in [mailer.js](utils/mailer.js), not routes
5. **Mongoose session storage requires `connect-mongo`** - don't remove this package for production

---

## Development Guidance

-   Before adding features: check if form limit or rate limits need adjustment
-   Test email integration locally with Mailtrap or similar SMTP mock
-   CORS is permissive (`origin: '*'`) for embed compatibility - do not restrict without testing embeds
-   Use `.lean()` on Form.find() queries for performance (no need for full Mongoose docs in dashboard)
-   Verify `trust proxy` setting matches deployment environment
