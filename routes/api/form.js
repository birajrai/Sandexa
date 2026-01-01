const express = require('express');
const router = express.Router();
const Form = require('../../models/Form');
const Submission = require('../../models/Submission');
const nodemailer = require('nodemailer');
const config = require('../../config');
const { validateSubmission } = require('../../utils/validators');
const { generateFormId, getClientIP, sanitizeInput } = require('../../utils/helpers');

// Handle CORS preflight for all routes
router.options('*', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.sendStatus(200);
});


const { ensureAuthenticated } = require('../../utils/helpers');

// Create a new form
router.post('/create', ensureAuthenticated, async (req, res) => {
  try {
    const { name, description, fields, recipientEmail, discordWebhook } = req.body;

    if (!name || !fields || !Array.isArray(fields) || fields.length === 0 || !recipientEmail) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check form limit (3 forms per user)
    const formCount = await Form.countDocuments({ owner: req.user._id });
    if (formCount >= 3) {
      return res.status(403).json({ error: 'You have reached the maximum limit of 3 forms. Please delete an existing form to create a new one.' });
    }

    const formId = generateFormId();
    const form = new Form({
      owner: req.user._id,
      name,
      description: description || '',
      fields: fields.map((field, index) => ({
        name: field.name,
        type: field.type || 'text',
        label: field.label || field.name,
        placeholder: field.placeholder || '',
        required: field.required || false,
        order: field.order !== undefined ? field.order : index
      })),
      recipientEmail,
      theme: req.body.theme || 'dark',
      discordWebhook: discordWebhook || '',
      formId
    });

    await form.save();

    res.json({
      success: true,
      form: {
        id: form._id,
        formId: form.formId,
        name: form.name,
        embedCode: `<script src="${config.baseURL}/js/embed.js" data-form-id="${form.formId}"></script>`
      }
    });
  } catch (error) {
    console.error('Form creation error:', error);
    res.status(500).json({ error: 'Failed to create form' });
  }
});

// Update a form
router.put('/:formId', ensureAuthenticated, async (req, res) => {
  try {
    const { name, description, fields, recipientEmail, discordWebhook } = req.body;

    const form = await Form.findOne({
      _id: req.params.formId,
      owner: req.user._id
    });

    if (!form) {
      return res.status(404).json({ error: 'Form not found' });
    }

    if (!name || !fields || !Array.isArray(fields) || fields.length === 0 || !recipientEmail) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    form.name = name;
    form.description = description || '';
    form.recipientEmail = recipientEmail;
    form.theme = req.body.theme || 'dark';
    form.discordWebhook = discordWebhook || '';
    form.fields = fields.map((field, index) => ({
      name: field.name,
      type: field.type || 'text',
      label: field.label || field.name,
      placeholder: field.placeholder || '',
      required: field.required || false,
      order: field.order !== undefined ? field.order : index
    }));
    form.updatedAt = Date.now();

    await form.save();

    res.json({
      success: true,
      form: {
        id: form._id,
        formId: form.formId,
        name: form.name
      }
    });
  } catch (error) {
    console.error('Form update error:', error);
    res.status(500).json({ error: 'Failed to update form' });
  }
});

// Delete a form
router.delete('/:formId', ensureAuthenticated, async (req, res) => {
  try {
    const form = await Form.findOne({
      _id: req.params.formId,
      owner: req.user._id
    });

    if (!form) {
      return res.status(404).json({ error: 'Form not found' });
    }

    // Delete all submissions for this form
    await Submission.deleteMany({ form: form._id });

    // Delete the form
    await Form.deleteOne({ _id: form._id });

    res.json({ success: true });
  } catch (error) {
    console.error('Form deletion error:', error);
    res.status(500).json({ error: 'Failed to delete form' });
  }
});

// Submit form data (public endpoint)
router.post('/submit/:formId', async (req, res) => {
  try {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    const form = await Form.findOne({ formId: req.params.formId });

    if (!form) {
      return res.status(404).json({ error: 'Form not found' });
    }

    // Website restriction: if set, only allow requests with matching referer/origin
    if (form.website && form.website.trim() !== '') {
      const checkDomain = form.website.trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
      const referer = (req.get('referer') || req.get('origin') || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
      if (!referer || !referer.toLowerCase().startsWith(checkDomain.toLowerCase())) {
        return res.status(403).json({
          error: 'Submissions are restricted to ' + checkDomain
        });
      }
    }

    // Honeypot check
    if (form.honeypot && req.body.website) {
      // This is likely a bot
      return res.json({ success: true }); // Silent fail
    }

    // Validate submission
    const validation = validateSubmission(form, req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.errors.join(', ') });
    }

    // Sanitize and prepare submission data
    const submissionData = new Map();
    for (const field of form.fields) {
      const value = req.body[field.name] || '';
      submissionData.set(field.name, sanitizeInput(value));
    }

    // Save submission
    const submission = new Submission({
      form: form._id,
      data: submissionData,
      ipAddress: getClientIP(req),
      userAgent: req.headers['user-agent'] || ''
    });
    await submission.save();

    // Send email notification
    try {
      const transporter = nodemailer.createTransport({
        host: config.mail.host,
        port: config.mail.port,
        secure: config.mail.secure,
        auth: config.mail.auth
      });

      // Build email body
      let emailBody = `<h2>New Submission for "${form.name}"</h2>`;
      emailBody += `<p><strong>Submitted:</strong> ${new Date().toLocaleString()}</p>`;
      emailBody += `<hr>`;

      for (const field of form.fields) {
        const value = submissionData.get(field.name) || '';
        emailBody += `<p><strong>${field.label}:</strong> ${value}</p>`;
      }

      emailBody += `<hr>`;
      emailBody += `<p><small>IP: ${submission.ipAddress}</small></p>`;

      await transporter.sendMail({
        from: config.mail.auth.user,
        to: form.recipientEmail,
        subject: `New Submission: ${form.name}`,
        html: emailBody
      });
    } catch (emailError) {
      console.error('Email sending error:', emailError);
      // Don't fail the submission if email fails
    }

    // Send Discord notification
    if (form.discordWebhook && form.discordWebhook.trim() !== '') {
      try {
        const embeds = [{
          title: `New Submission: ${form.name}`,
          color: 0x58a6ff,
          fields: form.fields.map(field => ({
            name: field.label,
            value: String(submissionData.get(field.name) || 'N/A').substring(0, 1024),
            inline: false
          })),
          footer: {
            text: `IP: ${submission.ipAddress} | Sandexa Form Service`
          },
          timestamp: new Date().toISOString()
        }];

        await fetch(form.discordWebhook, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ embeds })
        });
      } catch (discordError) {
        console.error('Discord webhook error:', discordError);
      }
    }

    res.json({ success: true, message: 'Form submitted successfully' });
  } catch (error) {
    console.error('Form submission error:', error);
    res.status(500).json({ error: 'Failed to submit form' });
  }
});

// Get form details (for embed)
router.get('/embed/:formId', async (req, res) => {
  try {
    const form = await Form.findOne({ formId: req.params.formId }).lean();

    if (!form) {
      return res.status(404).json({
        success: false,
        error: 'Form not found'
      });
    }

    // Website restriction: if set, only allow requests with matching referer/origin
    if (form.website && form.website.trim() !== '') {
      const checkDomain = form.website.trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
      const referer = (req.get('referer') || req.get('origin') || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
      if (!referer || !referer.toLowerCase().startsWith(checkDomain.toLowerCase())) {
        return res.status(403).json({
          success: false,
          error: 'Embedding is restricted to ' + checkDomain
        });
      }
    }

    // Set CORS headers explicitly
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    res.json({
      success: true,
      form: {
        id: form.formId,
        name: form.name,
        description: form.description || '',
        theme: form.theme || 'dark',
        fields: form.fields
      }
    });
  } catch (error) {
    console.error('Form fetch error:', error);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.status(500).json({
      success: false,
      error: 'Failed to fetch form'
    });
  }
});

module.exports = router;

