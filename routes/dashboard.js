const express = require('express');
const router = express.Router();
const Form = require('../models/Form');
const User = require('../models/User');
const Submission = require('../models/Submission');
const crypto = require('crypto');
const config = require('../config');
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
    let cooldownDaysLeft = 0;
    if (req.user.emailVerified && req.user.emailLastUpdated) {
      const lastUpdate = new Date(req.user.emailLastUpdated);
      const cooldownEnd = new Date(lastUpdate.getTime() + 7 * 24 * 60 * 60 * 1000);
      if (cooldownEnd > new Date()) {
        cooldownDaysLeft = Math.ceil((cooldownEnd - new Date()) / (1000 * 60 * 60 * 24));
      }
    }

    // Get active form count
    const activeFormCount = await Form.countDocuments({ owner: req.user._id });

    res.render('pages/settings', {
      title: 'Settings - Sandexa',
      user: req.user,
      turnstileSiteKey: config.turnstile.siteKey,
      verified: req.query.verified,
      cooldownDaysLeft,
      activeFormCount,
      maxForms: 3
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
    const { email, turnstileToken } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    // START: Turnstile Verification
    if (!turnstileToken) return res.status(400).json({ error: 'Please complete the security check' });

    // Note: Actual implementation would fetch Cloudflare here. 
    // Using a mocked check if secret is testing key or implementing the fetch.
    try {
      const turnstileVerify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          secret: config.turnstile.secretKey,
          response: turnstileToken
        })
      });
      const turnstileData = await turnstileVerify.json();
      if (!turnstileData.success) {
        return res.status(400).json({ error: 'Security check failed' });
      }
    } catch (err) {
      console.error('Turnstile error:', err);
      // Fail open or closed? Safer to fail closed but for dev maybe log?
      return res.status(500).json({ error: 'Security validation error' });
    }
    // END: Turnstile Verification

    const user = await User.findById(req.user._id);

    // Rate Limit: 30 seconds
    if (user.lastVerificationRequest) {
      const secondsSinceRequest = (Date.now() - new Date(user.lastVerificationRequest).getTime()) / 1000;
      if (secondsSinceRequest < 30) {
        return res.status(429).json({
          error: `Please wait ${Math.ceil(30 - secondsSinceRequest)} seconds before requesting another email.`
        });
      }
    }

    // 7-day cooldown check (only if attempting to CHANGE a verified email)
    // If the new email is DIFFERENT from the current verified email
    if (user.emailVerified && user.emailLastUpdated && user.email !== email.trim()) {
      const daysSinceUpdate = (Date.now() - new Date(user.emailLastUpdated).getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceUpdate < 7) {
        return res.status(400).json({
          error: `You can only change your verified email once every 7 days. Please wait ${Math.ceil(7 - daysSinceUpdate)} days.`
        });
      }
    }

    // If trying to verify the SAME email that is already set but unverified, or a new email
    // Reuse token if it exists and we are just retrying the same email?
    // The user said "same one link can work". 
    // If we generate a new token every time, the old link dies. 
    // If the email hasn't changed, let's keep the existing token if present.

    let verificationToken = user.verificationToken;
    // Only generate new token if:
    // 1. No token exists
    // 2. Email is changing
    // 3. User specifically requested resend (implied by hitting this endpoint again? logic above handles rate limit so maybe okay to refresh or keep)

    // To support "same link works", we should try to keep the token if the email provided matches the user's current (unverified) email.
    if (!verificationToken || user.email !== email.trim()) {
      verificationToken = crypto.randomBytes(32).toString('hex');
    }

    console.log(`[DEBUG] Verification link for ${email}: ${config.baseURL}/dashboard/settings/verify-email?token=${verificationToken}`);

    await User.findByIdAndUpdate(req.user._id, {
      email: email.trim(),
      emailVerified: false,
      verificationToken,
      lastVerificationRequest: Date.now(),
      // Only update emailLastUpdated if we are actually completing a verification? 
      // Or when we START the process? usually when we start a change that locks the account?
      // Actually, better to update 'emailLastUpdated' only when it becomes VERIFIED to start the 7 day timer?
      // The previous code updated it here. If I update it here, people can't change it back if they made a typo?
      // "to change email after verification we need 7days cooldown" implies the cooldown starts AFTER verification.
      // So I will remove emailLastUpdated from here and move it to the verification success handler.
      // BUT, we need to distinguish between "I just set this email" and "I verified it".
      // Let's stick to updating it ON VERIFICATION.
    });

    try {
      await sendVerificationEmail(email.trim(), verificationToken);
    } catch (mailError) {
      console.error('Failed to send verification email:', mailError);
    }

    res.json({ success: true, message: 'Verification link sent!' });
  } catch (error) {
    console.error('Update email error:', error);
    res.status(500).json({ error: 'Failed to update email' });
  }
});

// Verify email via Link
router.get('/settings/verify-email', async (req, res) => {
  try {
    const { token } = req.query;
    if (!token) return res.render('pages/error', { title: 'Error', error: 'Invalid verification link' });

    const user = await User.findOne({ verificationToken: token });

    if (user) {
      user.emailVerified = true;
      user.verificationToken = '';
      user.emailLastUpdated = Date.now(); // Start the 7-day cooldown NOW
      await user.save();

      // If user is logged in, redirect to settings with success
      // If not logged in, they might need to login. 
      // Current flow: "ensureAuthenticated" isn't on this specific route handler wrapper?
      // Wait, I should probably redirect to login if they aren't logged in, but email verification 
      // often works without login effectively if the token is unique enough.
      // However, for security, maybe require login?
      // The user object was found via token, so we know who it is.
      // I'll redirect to dashboard/settings with a query param for success toast.

      // Re-login might be needed if session is separate.
      // But I'll just redirect to /dashboard/settings

      return res.redirect('/dashboard/settings?verified=true');
    } else {
      return res.render('pages/error', { title: 'Invalid Link', error: 'Verification link is invalid or expired.' });
    }
  } catch (error) {
    console.error('Verify email link error:', error);
    res.status(500).render('pages/error', { title: 'Error', error: 'Verification failed' });
  }
});

// Legacy/Manual Verify (Optional, could remove or keep for testing)
router.post('/settings/verify-legacy', ensureAuthenticated, async (req, res) => {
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

