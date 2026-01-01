# Sandexa

A web platform that enables users to create contact forms without configuring SMTP. Users authenticate via GitHub OAuth, create forms, obtain embed codes, and receive submissions directly via email.

🌐 **Live Demo:** [https://sandexa.calypsostudio.tech/](https://sandexa.calypsostudio.tech/)

## Features

- 🔐 **GitHub OAuth Authentication** - Secure login with your GitHub account
- 📝 **Custom Form Builder** - Create forms with multiple field types
- 💻 **Easy Embedding** - Simple script tag to embed forms on any website
- 📧 **Email Notifications** - Receive submissions via email (Nodemailer)
- 🎨 **GitHub Dark Theme** - Beautiful dark theme inspired by GitHub
- 📊 **Submission Dashboard** - View and manage all form submissions
- 🛡️ **Spam Protection** - Built-in honeypot protection

## Tech Stack

- **Backend:** Node.js + Express.js
- **Database:** MongoDB via Mongoose
- **Authentication:** GitHub OAuth (Passport.js)
- **Email Sending:** Nodemailer
- **Templating:** EJS
- **Frontend:** Vanilla JavaScript, CSS

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- GitHub OAuth App credentials
- Email account for sending notifications (Gmail, etc.)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Sandexa
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create a `.env` file in the root directory:
   
   **For Development:**
   ```env
   GITHUB_CLIENT_ID=your-github-client-id
   GITHUB_CLIENT_SECRET=your-github-client-secret
   GITHUB_CALLBACK_URL=http://localhost:3000/auth/github/callback
   SESSION_SECRET=your-super-secret-session-key
   MONGO_URI=mongodb://localhost:27017/sandexa
   MAIL_HOST=smtp.gmail.com
   MAIL_PORT=587
   MAIL_SECURE=false
   MAIL_USER=your-email@gmail.com
   MAIL_PASS=your-app-password
   PORT=3000
   BASE_URL=http://localhost:3000
   ```
   
   **For Production:**
   ```env
   GITHUB_CLIENT_ID=your-github-client-id
   GITHUB_CLIENT_SECRET=your-github-client-secret
   GITHUB_CALLBACK_URL=https://sandexa.calypsostudio.tech/auth/github/callback
   SESSION_SECRET=your-super-secret-session-key
   MONGO_URI=your-mongodb-connection-string
   MAIL_HOST=smtp.gmail.com
   MAIL_PORT=587
   MAIL_SECURE=false
   MAIL_USER=your-email@gmail.com
   MAIL_PASS=your-app-password
   PORT=10000
   BASE_URL=https://sandexa.calypsostudio.tech
   ```

4. **Set up GitHub OAuth App**

   - Go to GitHub Settings → Developer settings → OAuth Apps
   - Create a new OAuth App
   - For development: Set Authorization callback URL to: `http://localhost:3000/auth/github/callback`
   - For production: Set Authorization callback URL to: `https://sandexa.calypsostudio.tech/auth/github/callback`
   - Copy Client ID and Client Secret to your `.env` file

5. **Set up MongoDB**

   - Install MongoDB locally or use MongoDB Atlas (cloud)
   - Update `MONGO_URI` in `.env` with your connection string

6. **Configure Email (Gmail example)**

   - For Gmail, you'll need to create an App Password
   - Go to Google Account → Security → 2-Step Verification → App passwords
   - Generate an app password and use it in `MAIL_PASS`

## Running the Application

1. **Start MongoDB** (if running locally)
   ```bash
   mongod
   ```

2. **Start the server**
   ```bash
   npm start
   ```
   
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

3. **Open your browser**
   ```
   http://localhost:3000
   ```

## Usage

1. **Login**: Click "Login with GitHub" and authorize the application
2. **Create Form**: Go to Dashboard → Create New Form
   - Enter form name and description
   - Add recipient email
   - Add form fields (name, label, type, required)
3. **Get Embed Code**: Click the copy icon on any form card to get the embed code
4. **Embed Form**: Paste the script tag into any website
5. **View Submissions**: Click "View Submissions" to see all form submissions

## Project Structure

```
/
├─ package.json              # Dependencies and scripts
├─ server.js                 # Main server entry
├─ config.js                 # App configuration
├─ routes/                   # Route handlers
│   ├─ index.js              # Landing page routes
│   ├─ auth.js               # GitHub OAuth routes
│   ├─ dashboard.js          # Dashboard routes
│   └─ api/
│       └─ form.js           # Form API endpoints
├─ models/                   # MongoDB models
│   ├─ User.js
│   ├─ Form.js
│   └─ Submission.js
├─ auth/
│   └─ github.js             # Passport GitHub strategy
├─ views/                    # EJS templates
│   ├─ pages/
│   └─ partials/
├─ public/                   # Static assets
│   ├─ css/
│   └─ js/
└─ utils/                    # Helper functions
    ├─ validators.js
    └─ helpers.js
```

## API Endpoints

### Public Endpoints
- `GET /` - Landing page
- `GET /login` - Login page
- `GET /auth/github` - Initiate GitHub OAuth
- `GET /auth/github/callback` - GitHub OAuth callback
- `GET /api/form/embed/:formId` - Get form data for embedding
- `POST /api/form/submit/:formId` - Submit form data

### Protected Endpoints (require authentication)
- `GET /dashboard` - User dashboard
- `GET /dashboard/form/:formId` - View form submissions
- `POST /api/form/create` - Create new form
- `DELETE /api/form/:formId` - Delete form

## Security Features

- **Honeypot Protection**: Hidden field to catch bots
- **Input Sanitization**: XSS protection for user inputs
- **Session Management**: Secure session handling
- **Authentication**: GitHub OAuth for secure login

## Future Enhancements

- Analytics dashboard with charts
- Advanced spam protection (CAPTCHA, Turnstile)
- Webhook integrations (Discord, Slack)
- Customizable themes
- Rate limiting
- Form analytics (views, conversion rates)

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

