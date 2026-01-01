module.exports = {
  // GitHub OAuth credentials
  github: {
    clientID: 'Iv1.760ca6d1252e9b5d',
    clientSecret: 'fdad1c41a32d9621e82a448bdbf1cb62b58d2074',
    callbackURL: 'https://sandexa.calypsostudio.tech/auth/github/callback'
  },

  // Session secret
  sessionSecret: 'd87043644811a07438845135f2865885',

  // MongoDB connection
  mongoURI: 'mongodb+srv://sandexa:sandexa@sandexa.p66bpox.mongodb.net/?appName=Sandexa',

  // Nodemailer configuration
  mail: {
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: 'calypso.auth@gmail.com',
      pass: 'ygwmmwivpviwncpc'
    }
  },

  // App settings
  port: 10000,
  baseURL: 'https://sandexa.calypsostudio.tech',

  // Cloudflare Turnstile
  turnstile: {
    siteKey: '0x4AAAAAAB-b-PLsOvYxdt0U', // Testing key
    secretKey: '0x4AAAAAAB-b-DRsuGx2zIXb1c-RvqTRO1I' // Testing key
  }
};

