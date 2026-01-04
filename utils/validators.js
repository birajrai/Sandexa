/**
 * Constants
 */
const FIELD_NAME_REGEX = /^[a-zA-Z0-9_-]+$/;
const DISCORD_WEBHOOK_PREFIXES = [
  'https://discord.com/api/webhooks/',
  'https://discordapp.com/api/webhooks/'
];

/**
 * Validate email format
 * Based on HTML5 email validation spec with length checks
 */
function isValidEmail(email) {
  // Check length first for performance
  if (!email || email.length > 254) {
    return false;
  }
  
  // HTML5 email validation pattern
  // Matches: local-part@domain where:
  // - local-part: letters, numbers, and special chars .!#$%&'*+/=?^_`{|}~-
  // - domain: letters, numbers, hyphens (not at start/end), with dots between labels
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  return emailRegex.test(email);
}

/**
 * Validate Discord webhook URL
 * @param {string} url - The Discord webhook URL to validate
 * @returns {boolean} - True if valid Discord webhook URL
 */
function isValidDiscordWebhook(url) {
  if (!url || typeof url !== 'string') {
    return false;
  }
  
  const trimmedUrl = url.trim();
  return DISCORD_WEBHOOK_PREFIXES.some(prefix => trimmedUrl.startsWith(prefix));
}

/**
 * Validate field name format
 */
function isValidFieldName(name) {
  return typeof name === 'string' && FIELD_NAME_REGEX.test(name);
}

/**
 * Validate form fields array
 * @param {Array} fields - Array of field objects
 * @returns {Object} - { valid: boolean, error: string }
 */
function validateFormFields(fields) {
  if (!Array.isArray(fields) || fields.length === 0) {
    return { valid: false, error: 'At least one field is required' };
  }

  for (const field of fields) {
    if (!field.name || !isValidFieldName(field.name)) {
      return { 
        valid: false, 
        error: 'Invalid field name. Use only letters, numbers, underscores, and hyphens.' 
      };
    }
    if (!field.label || typeof field.label !== 'string') {
      return { valid: false, error: 'Each field must have a label' };
    }
  }

  return { valid: true };
}

/**
 * Validate form field data
 */
function validateField(field, value) {
  // Ensure value is a string for validation
  const strValue = value !== null && value !== undefined ? String(value) : '';

  if (field.required && strValue.trim() === '') {
    return { valid: false, error: `${field.label} is required` };
  }

  if (strValue.trim() !== '') {
    switch (field.type) {
      case 'email':
        if (!isValidEmail(strValue)) {
          return { valid: false, error: `${field.label} must be a valid email` };
        }
        break;
      case 'url':
        try {
          new URL(strValue);
        } catch {
          return { valid: false, error: `${field.label} must be a valid URL` };
        }
        break;
      case 'number':
        if (isNaN(strValue)) {
          return { valid: false, error: `${field.label} must be a number` };
        }
        break;
    }
  }

  return { valid: true };
}

/**
 * Validate form submission data against form fields
 */
function validateSubmission(form, submissionData) {
  const errors = [];

  for (const field of form.fields) {
    const value = submissionData[field.name] || '';
    const validation = validateField(field, value);

    if (!validation.valid) {
      errors.push(validation.error);
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

module.exports = {
  isValidEmail,
  isValidFieldName,
  isValidDiscordWebhook,
  validateFormFields,
  validateField,
  validateSubmission
};

