/**
 * Validate email format
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate form field data
 */
function validateField(field, value) {
  if (field.required && (!value || value.trim() === '')) {
    return { valid: false, error: `${field.label} is required` };
  }

  if (value && value.trim() !== '') {
    switch (field.type) {
      case 'email':
        if (!isValidEmail(value)) {
          return { valid: false, error: `${field.label} must be a valid email` };
        }
        break;
      case 'url':
        try {
          new URL(value);
        } catch {
          return { valid: false, error: `${field.label} must be a valid URL` };
        }
        break;
      case 'number':
        if (isNaN(value)) {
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

