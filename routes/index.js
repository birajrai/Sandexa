const express = require('express');
const router = express.Router();

// Landing page
router.get('/', (req, res) => {
  res.render('pages/index', {
    title: 'Sandexa - Contact Forms Without SMTP',
    user: req.user
  });
});

module.exports = router;

