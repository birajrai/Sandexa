const express = require('express');
const router = express.Router();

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

