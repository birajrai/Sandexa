const express = require('express');
const router = express.Router();
const Form = require('../models/Form');
const Submission = require('../models/Submission');

// Middleware to ensure user is authenticated
function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/login');
}

// Dashboard home
router.get('/', ensureAuthenticated, async (req, res) => {
  try {
    const forms = await Form.find({ owner: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    
    // Get submission counts for each form
    const formsWithCounts = await Promise.all(
      forms.map(async (form) => {
        const count = await Submission.countDocuments({ form: form._id });
        return { ...form, submissionCount: count };
      })
    );

    res.render('pages/dashboard', {
      title: 'Dashboard - Sandexa',
      user: req.user,
      forms: formsWithCounts
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      error: 'Failed to load dashboard'
    });
  }
});

// View form submissions
router.get('/form/:formId', ensureAuthenticated, async (req, res) => {
  try {
    const form = await Form.findOne({
      _id: req.params.formId,
      owner: req.user._id
    });

    if (!form) {
      return res.status(404).render('pages/error', {
        title: 'Not Found',
        error: 'Form not found'
      });
    }

    const submissions = await Submission.find({ form: form._id })
      .sort({ createdAt: -1 })
      .limit(100);
    
    // Convert Map to object for EJS template
    const submissionsData = submissions.map(sub => ({
      ...sub.toObject(),
      data: Object.fromEntries(sub.data)
    }));

    res.render('pages/form', {
      title: `${form.name} - Submissions`,
      user: req.user,
      form,
      submissions: submissionsData
    });
  } catch (error) {
    console.error('Form view error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      error: 'Failed to load form'
    });
  }
});

module.exports = router;

