/**
 * Sandexa Form Embed Script
 * Automatically loads and renders forms based on data-form-id attribute
 */

(function () {
    'use strict';

    // Get the script tag that loaded this file
    // Handle case where multiple scripts are present by skipping already processed ones
    const scriptTag = document.currentScript || document.querySelector('script[data-form-id]:not([data-processed])');
    if (!scriptTag) return;

    // Mark as processed to avoid duplicate selection if currentScript is not supported
    scriptTag.setAttribute('data-processed', 'true');

    const formId = scriptTag.getAttribute('data-form-id');
    if (!formId) return;

    // Get base URL from script src or use data attribute
    const scriptSrc = scriptTag.src;
    let baseURL = scriptTag.getAttribute('data-base-url');

    if (!baseURL) {
        // Extract base URL from script src
        if (scriptSrc) {
            try {
                const url = new URL(scriptSrc);
                baseURL = url.origin;
            } catch (e) {
                baseURL = window.location.origin;
            }
        } else {
            // Fallback to current origin
            baseURL = window.location.origin;
        }
    }

    // Create container for the form with a unique ID
    const containerId = `sandexa-container-${formId}`;
    const container = document.createElement('div');
    container.className = 'sandexa-form-container';
    container.id = containerId;

    // Insert container before the script tag
    scriptTag.parentNode.insertBefore(container, scriptTag);

    // Return generated unique ID for the style tag
    function getStyleId() {
        return `sandexa-form-styles-${formId}`;
    }

    // Function to get theme class
    function getThemeClass(theme) {
        if (theme === 'auto') {
            return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        return theme || 'dark';
    }

    // Function to inject CSS based on theme, scoped to this form instance
    function injectThemeCSS(theme) {
        // Check if container still exists to avoid unnecessary work
        if (!document.getElementById(containerId)) return;

        const themeClass = getThemeClass(theme);
        const isDark = themeClass === 'dark';
        const styleId = getStyleId();

        // Scoped selectors
        const scope = `#${containerId}`;

        const cssContent = `
      ${scope} {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif;
        max-width: 600px;
        margin: 0 auto;
        display: block;
      }
      ${scope} .sandexa-form {
        background-color: ${isDark ? '#161b22' : '#ffffff'};
        border: 1px solid ${isDark ? '#30363d' : '#d1d9e0'};
        border-radius: 6px;
        padding: 24px;
        color: ${isDark ? '#c9d1d9' : '#24292f'};
        box-sizing: border-box;
      }
      ${scope} .sandexa-form * {
        box-sizing: border-box;
      }
      ${scope} .sandexa-form-title {
        font-size: 20px;
        font-weight: 600;
        margin-bottom: 8px;
        margin-top: 0;
        color: ${isDark ? '#c9d1d9' : '#24292f'};
      }
      ${scope} .sandexa-form-description {
        color: ${isDark ? '#8b949e' : '#57606a'};
        margin-bottom: 24px;
        font-size: 14px;
      }
      ${scope} .sandexa-form-group {
        margin-bottom: 20px;
      }
      ${scope} .sandexa-form-label {
        display: block;
        margin-bottom: 8px;
        color: ${isDark ? '#c9d1d9' : '#24292f'};
        font-weight: 500;
        font-size: 14px;
      }
      ${scope} .sandexa-form-input,
      ${scope} .sandexa-form-textarea {
        width: 100%;
        padding: 8px 12px;
        background-color: ${isDark ? '#0d1117' : '#ffffff'};
        border: 1px solid ${isDark ? '#30363d' : '#d1d9e0'};
        border-radius: 6px;
        color: ${isDark ? '#c9d1d9' : '#24292f'};
        font-size: 14px;
        font-family: inherit;
        transition: border-color 0.2s;
      }
      ${scope} .sandexa-form-input:focus,
      ${scope} .sandexa-form-textarea:focus {
        outline: none;
        border-color: #58a6ff;
        box-shadow: 0 0 0 3px rgba(88, 166, 255, 0.1);
      }
      ${scope} .sandexa-form-textarea {
        resize: vertical;
        min-height: 100px;
      }
      ${scope} .sandexa-form-submit {
        background-color: #58a6ff;
        border: 1px solid #58a6ff;
        color: #fff;
        padding: 10px 20px;
        border-radius: 6px;
        font-weight: 500;
        cursor: pointer;
        font-size: 14px;
        transition: background-color 0.2s;
      }
      ${scope} .sandexa-form-submit:hover {
        background-color: #79c0ff;
      }
      ${scope} .sandexa-form-submit:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
      ${scope} .sandexa-form-message {
        padding: 12px;
        border-radius: 6px;
        margin-bottom: 16px;
        font-size: 14px;
      }
      ${scope} .sandexa-form-message.success {
        background-color: rgba(63, 185, 80, 0.1);
        border: 1px solid #3fb950;
        color: #3fb950;
      }
      ${scope} .sandexa-form-message.error {
        background-color: rgba(248, 81, 73, 0.1);
        border: 1px solid #f85149;
        color: #f85149;
      }
      ${scope} .sandexa-form-honeypot {
        position: absolute;
        left: -9999px;
        opacity: 0;
      }
    `;

        // Remove existing style for this form if any
        const existingStyle = document.getElementById(styleId);
        if (existingStyle) {
            existingStyle.remove();
        }

        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = cssContent;
        document.head.appendChild(style);
    }

    // Inject default dark theme CSS initially
    injectThemeCSS('dark');

    // Fetch form data
    fetch(`${baseURL}/api/form/embed/${formId}`, {
        method: 'GET',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
        },
        mode: 'cors',
        credentials: 'omit',
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            // Safety check: Is container still in DOM?
            if (!document.getElementById(containerId)) return;

            if (!data.success || !data.form) {
                container.innerHTML =
                    '<p style="color: #f85149; padding: 12px;">Form not found. Please check the form ID.</p>';
                return;
            }

            const form = data.form;
            // Apply theme
            injectThemeCSS(form.theme || 'dark');

            // Listen for theme changes if auto theme
            if (form.theme === 'auto') {
                const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

                const handleChange = () => {
                    // Memory leak prevention: Check if container exists
                    if (!document.getElementById(containerId)) {
                        // Container is gone, remove listener
                        mediaQuery.removeEventListener('change', handleChange);
                        return;
                    }
                    injectThemeCSS('auto');
                };

                mediaQuery.addEventListener('change', handleChange);
            }

            renderForm(form);
        })
        .catch(error => {
            console.error('Error loading form:', error);
            if (document.getElementById(containerId)) {
                container.innerHTML =
                    '<p style="color: #f85149; padding: 12px;">Error loading form. Please check your connection and try again.</p>';
            }
        });

    function renderForm(form) {
        if (!document.getElementById(containerId)) return;

        let turnstileWidgetId = null;

        // Inject Turnstile script if siteKey is present
        if (form.turnstileSiteKey) {
            // Check if script already exists to avoid duplicates
            if (!document.querySelector('script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]')) {
                const script = document.createElement('script');
                script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
                script.async = true;
                script.defer = true;
                document.head.appendChild(script);
            }
        }

        const formHTML = `
      <form class="sandexa-form" id="sandexa-form-${form.id}">
        ${form.name ? `<h2 class="sandexa-form-title">${escapeHtml(form.name)}</h2>` : ''}
        <div class="sandexa-form-honeypot">
          <input type="text" name="website" tabindex="-1" autocomplete="off">
        </div>
        ${form.fields
            .map(
                field => `
          <div class="sandexa-form-group">
            <label class="sandexa-form-label">
              ${escapeHtml(field.label)}
              ${field.required ? '<span style="color: #f85149;">*</span>' : ''}
            </label>
            ${
                field.type === 'textarea'
                    ? `<textarea 
                   class="sandexa-form-textarea" 
                   name="${escapeHtml(field.name)}" 
                   placeholder="${escapeHtml(field.placeholder || '')}"
                   ${field.required ? 'required' : ''}
                 ></textarea>`
                    : `<input 
                   type="${escapeHtml(field.type)}" 
                   class="sandexa-form-input" 
                   name="${escapeHtml(field.name)}" 
                   placeholder="${escapeHtml(field.placeholder || '')}"
                   ${field.required ? 'required' : ''}
                 />`
            }
          </div>
        `
            )
            .join('')}
        
        ${
            form.turnstileSiteKey
                ? `
          <div class="sandexa-form-group">
            <div class="cf-turnstile" id="turnstile-widget-${form.id}" data-sitekey="${form.turnstileSiteKey}"></div>
          </div>
        `
                : ''
        }

        <button type="submit" class="sandexa-form-submit">Submit</button>
        <div id="sandexa-message-${form.id}" class="sandexa-message-container"></div>
      </form>
    `;

        container.innerHTML = formHTML;

        // Render Turnstile widget after DOM is ready
        if (form.turnstileSiteKey) {
            const turnstileContainer = document.getElementById(`turnstile-widget-${form.id}`);
            if (turnstileContainer) {
                const renderTurnstile = () => {
                    if (window.turnstile && window.turnstile.render) {
                        try {
                            turnstileWidgetId = window.turnstile.render(`#turnstile-widget-${form.id}`, {
                                sitekey: form.turnstileSiteKey,
                                theme: form.theme === 'light' ? 'light' : 'dark',
                                size: 'normal',
                            });
                        } catch (error) {
                            console.error('Error rendering Turnstile:', error);
                        }
                    } else {
                        // Retry after a short delay if turnstile is not ready
                        setTimeout(renderTurnstile, 100);
                    }
                };

                // Start rendering attempt
                setTimeout(renderTurnstile, 100);
            }
        }

        // Handle form submission
        const formElement = document.getElementById(`sandexa-form-${form.id}`);
        if (formElement) {
            formElement.addEventListener('submit', e => handleSubmit(e, form.id, turnstileWidgetId));
        }
    }

    async function handleSubmit(event, formId, turnstileWidgetId) {
        event.preventDefault();
        const form = event.target;
        // Scoped selection
        const submitButton = form.querySelector('.sandexa-form-submit');
        const messageDiv = document.getElementById(`sandexa-message-${formId}`);

        // Disable submit button
        submitButton.disabled = true;
        submitButton.textContent = 'Submitting...';
        if (messageDiv) messageDiv.innerHTML = '';

        // Collect form data
        const formData = new FormData(form);
        const data = {};
        for (const [key, value] of formData.entries()) {
            if (key !== 'website' && key !== 'cf-turnstile-response') {
                // Skip honeypot and raw turnstile response
                data[key] = value;
            }
        }

        // Get Turnstile token
        if (window.turnstile && turnstileWidgetId !== null) {
            try {
                const turnstileResponse = window.turnstile.getResponse(turnstileWidgetId);
                if (turnstileResponse) {
                    data.turnstileToken = turnstileResponse;
                }
            } catch (error) {
                console.error('Error getting Turnstile response:', error);
            }
        } else {
            // Fallback: try to get from form data
            const turnstileResponse = formData.get('cf-turnstile-response');
            if (turnstileResponse) {
                data.turnstileToken = turnstileResponse;
            }
        }

        try {
            const response = await fetch(`${baseURL}/api/form/submit/${formId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (messageDiv) {
                if (result.success) {
                    messageDiv.innerHTML =
                        '<div class="sandexa-form-message success">Thank you! Your submission has been received.</div>';
                    form.reset();

                    // Reset turnstile if exists
                    if (window.turnstile && turnstileWidgetId !== null) {
                        try {
                            window.turnstile.reset(turnstileWidgetId);
                        } catch (e) {
                            console.error('Error resetting Turnstile:', e);
                        }
                    }
                } else {
                    messageDiv.innerHTML = `<div class="sandexa-form-message error">${escapeHtml(
                        result.error || 'An error occurred'
                    )}</div>`;
                }
            }
        } catch (error) {
            if (messageDiv)
                messageDiv.innerHTML =
                    '<div class="sandexa-form-message error">An error occurred. Please try again later.</div>';
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = 'Submit';
            }
        }
    }

    function escapeHtml(text) {
        if (text === null || text === undefined) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
})();
