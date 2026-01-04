// Configuration with environment variable support
module.exports = {
  // GitHub OAuth credentials
  github: {
    clientID: process.env.GITHUB_CLIENT_ID || 'Iv1.760ca6d1252e9b5d',
    clientSecret: process.env.GITHUB_CLIENT_SECRET || 'fdad1c41a32d9621e82a448bdbf1cb62b58d2074',
    callbackURL: process.env.GITHUB_CALLBACK_URL || 'https://sandexa.calypsostudio.tech/auth/github/callback'
  },

  // Session secret
  sessionSecret: process.env.SESSION_SECRET || 'd87043644811a07438845135f2865885',

  // MongoDB connection
  mongoURI: process.env.MONGODB_URI || 'mongodb+srv://sandexa:sandexa@sandexa.p66bpox.mongodb.net/?appName=Sandexa',

  // Nodemailer configuration
  mail: {
    host: process.env.MAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.MAIL_PORT || '587'),
    secure: process.env.MAIL_SECURE === 'true' || false,
    auth: {
      user: process.env.MAIL_USER || 'calypso.auth@gmail.com',
      pass: process.env.MAIL_PASS || 'ygwmmwivpviwncpc'
    }
  },

  // App settings
  port: parseInt(process.env.PORT || '10000'),
  baseURL: process.env.BASE_URL || 'https://sandexa.calypsostudio.tech',

  // Cloudflare Turnstile
  turnstile: {
    siteKey: process.env.TURNSTILE_SITE_KEY || '0x4AAAAAAB-b-PLsOvYxdt0U', // Testing key
    secretKey: process.env.TURNSTILE_SECRET_KEY || '0x4AAAAAAB-b-DRsuGx2zIXb1c-RvqTRO1I' // Testing key
  }
};

