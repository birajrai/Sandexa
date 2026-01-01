const express = require('express');
const router = express.Router();
const Form = require('../models/Form');
const User = require('../models/User');
const Submission = require('../models/Submission');
const crypto = require('crypto');
const { sendVerificationEmail } = require('../utils/mailer');


const { ensureAuthenticated } = require('../utils/helpers');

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

    const formCount = formsWithCounts.length;
    const canCreateForm = formCount < 3;

    res.render('pages/dashboard', {
      title: 'Dashboard - Sandexa',
      user: req.user,
      forms: formsWithCounts,
      formCount: formCount,
      maxForms: 3,
      canCreateForm: canCreateForm
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      error: 'Failed to load dashboard'
    });
  }
});

// Create form page
router.get('/create', ensureAuthenticated, async (req, res) => {
  try {
    const formCount = await Form.countDocuments({ owner: req.user._id });
    const canCreateForm = formCount < 3;

    if (!canCreateForm) {
      return res.redirect('/dashboard');
    }

    res.render('pages/create-form', {
      title: 'Create Form - Sandexa',
      user: req.user,
      formCount: formCount,
      maxForms: 3
    });
  } catch (error) {
    console.error('Create form page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      error: 'Failed to load create form page'
    });
  }
});

// Edit form page
router.get('/edit/:formId', ensureAuthenticated, async (req, res) => {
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

    res.render('pages/edit-form', {
      title: `Edit ${form.name} - Sandexa`,
      user: req.user,
      form: form.toObject()
    });
  } catch (error) {
    console.error('Edit form page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      error: 'Failed to load edit form page'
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

// Responses page (all submissions across all forms)
router.get('/responses', ensureAuthenticated, async (req, res) => {
  try {
    const forms = await Form.find({ owner: req.user._id }).lean();
    const formIds = forms.map(f => f._id);

    const submissions = await Submission.find({ form: { $in: formIds } })
      .sort({ createdAt: -1 })
      .limit(200)
      .populate('form', 'name formId')
      .lean();

    // Convert Map to object for EJS template
    const submissionsData = submissions.map(sub => {
      const dataObj = sub.data instanceof Map ? Object.fromEntries(sub.data) : sub.data;
      return {
        ...sub,
        data: dataObj
      };
    });

    res.render('pages/responses', {
      title: 'Responses - Sandexa',
      user: req.user,
      submissions: submissionsData,
      forms: forms
    });
  } catch (error) {
    console.error('Responses page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      error: 'Failed to load responses'
    });
  }
});

// Settings page
router.get('/settings', ensureAuthenticated, async (req, res) => {
  try {
    res.render('pages/settings', {
      title: 'Settings - Sandexa',
      user: req.user
    });
  } catch (error) {
    console.error('Settings page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      error: 'Failed to load settings'
    });
  }
});

// Update global email settings
router.post('/settings/email', ensureAuthenticated, async (req, res) => {
  try {
    const email = req.body.email.trim();
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const verificationToken = crypto.randomBytes(3).toString('hex').toUpperCase();
    console.log(`[DEBUG] Generated verification token for ${email}: ${verificationToken}`);

    await User.findByIdAndUpdate(req.user._id, {
      email,
      emailVerified: false,
      verificationToken
    });

    try {
      await sendVerificationEmail(email, verificationToken);
    } catch (mailError) {
      console.error('Failed to send verification email:', mailError);
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Update email error:', error);
    res.status(500).json({ error: 'Failed to update email' });
  }
});

// Verify email
router.post('/settings/verify', ensureAuthenticated, async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ error: 'Token is required' });

    const user = await User.findById(req.user._id);
    const providedToken = token.trim().toUpperCase();

    if (user.verificationToken === providedToken) {
      user.emailVerified = true;
      user.verificationToken = '';
      await user.save();
      res.json({ success: true });
    } else {
      res.status(400).json({ error: 'Invalid verification token' });
    }
  } catch (error) {
    console.error('Verify email error:', error);
    res.status(500).json({ error: 'Failed to verify email' });
  }
});

// Resend verification
router.post('/settings/resend-verification', ensureAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.email || user.emailVerified) {
      return res.status(400).json({ error: 'Verification not required' });
    }

    const verificationToken = crypto.randomBytes(3).toString('hex').toUpperCase();
    console.log(`[DEBUG] Resending verification token for ${user.email}: ${verificationToken}`);
    user.verificationToken = verificationToken;
    await user.save();

    await sendVerificationEmail(user.email, verificationToken);
    res.json({ success: true });
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({ error: 'Failed to resend verification' });
  }
});

module.exports = router;

