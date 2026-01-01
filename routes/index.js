
const express = require('express');
const router = express.Router();

const config = require('../config');

// Contact page
router.get('/contact', (req, res) => {
  res.render('pages/contact', {
    title: 'Contact - Sandexa',
    user: req.user,
    turnstileSiteKey: config.turnstile.siteKey
  });
});

// Handle contact form submission
const { sendVerificationEmail, sendSubmissionEmail } = require('../utils/mailer');
router.post('/contact', async (req, res) => {
  const { name, email, type, message } = req.body;
  // TODO: Validate Turnstile here
  // Respond to user immediately
  res.render('pages/contact', {
    title: 'Contact - Sandexa',
    user: req.user,
    turnstileSiteKey: config.turnstile.siteKey,
    message: 'Thank you for contacting us! We will get back to you soon.'
  });
  // Send email asynchronously (fire-and-forget)
  sendSubmissionEmail(
    'support@calypsostudio.tech',
    'Contact Form',
    [
      { name: 'name', label: 'Name' },
      { name: 'email', label: 'Email' },
      { name: 'type', label: 'Type of Contact' },
      { name: 'message', label: 'Message' }
    ],
    new Map([
      ['name', name],
      ['email', email],
      ['type', type],
      ['message', message]
    ]),
    req.ip
  ).catch((err) => {
    console.error('Failed to send contact form email:', err);
  });
});

// Landing page
router.get('/', (req, res) => {
  res.render('pages/index', {
    title: 'Sandexa - Contact Forms Without SMTP',
    user: req.user
  });
});


// About page
router.get('/about', (req, res) => {
  res.render('pages/about', {
    title: 'About - Sandexa',
    user: req.user
  });
});

// Terms & Conditions page
router.get('/terms', (req, res) => {
  res.render('pages/terms', {
    title: 'Terms & Conditions - Sandexa',
    user: req.user
  });
});

// Privacy Policy page
router.get('/privacy', (req, res) => {
  res.render('pages/privacy', {
    title: 'Privacy Policy - Sandexa',
    user: req.user
  });
});

module.exports = router;

