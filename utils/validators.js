/**
 * Validate email format
 */
function isValidEmail(email) {
  // More comprehensive email validation
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  return emailRegex.test(email) && email.length <= 254;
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
  validateField,
  validateSubmission
};

