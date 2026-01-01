module.exports = {
  // GitHub OAuth credentials
  github: {
    clientID: process.env.GITHUB_CLIENT_ID || 'your-github-client-id',
    clientSecret: process.env.GITHUB_CLIENT_SECRET || 'your-github-client-secret',
    callbackURL: process.env.GITHUB_CALLBACK_URL || 'http://localhost:3000/auth/github/callback'
  },
  
  // Session secret
  sessionSecret: process.env.SESSION_SECRET || 'your-super-secret-session-key-change-this',
  
  // MongoDB connection
  mongoURI: process.env.MONGO_URI || 'mongodb://localhost:27017/sandexa',
  
  // Nodemailer configuration
  mail: {
    host: process.env.MAIL_HOST || 'smtp.gmail.com',
    port: process.env.MAIL_PORT || 587,
    secure: process.env.MAIL_SECURE === 'true' || false,
    auth: {
      user: process.env.MAIL_USER || 'your-email@gmail.com',
      pass: process.env.MAIL_PASS || 'your-app-password'
    }
  },
  
  // App settings
  port: process.env.PORT || 10000,
  baseURL: process.env.BASE_URL || 'http://localhost:10000'
};

