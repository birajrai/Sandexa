const nodemailer = require('nodemailer');
const config = require('../config');

const transporter = nodemailer.createTransport({
    host: config.mail.host,
    port: config.mail.port,
    secure: config.mail.secure,
    auth: config.mail.auth
});

/**
 * Send a verification email
 */
async function sendVerificationEmail(email, token) {
    const mailOptions = {
        from: `"Sandexa" <${config.mail.auth.user}>`,
        to: email,
        subject: 'Verify your delivery email - Sandexa',
        html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #58a6ff;">Verify your email</h2>
        <p>Hello,</p>
        <p>You requested to set this email as your global delivery address for Sandexa forms. Please use the following token to verify your email:</p>
        <div style="background: #f6f8fa; padding: 15px; border-radius: 5px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #333;">
          ${token}
        </div>
        <p>This token will expire in 24 hours.</p>
        <p>If you didn't request this, you can safely ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 12px; color: #888;">&copy; ${new Date().getFullYear()} Sandexa Form Service</p>
      </div>
    `
    };

    return transporter.sendMail(mailOptions);
}

/**
 * Send form submission email
 */
async function sendSubmissionEmail(recipientEmail, formName, fields, submissionData, ipAddress) {
    let emailBody = `<h2 style="color: #58a6ff;">New Submission for "${formName}"</h2>`;
    emailBody += `<p><strong>Submitted:</strong> ${new Date().toLocaleString()}</p>`;
    emailBody += `<hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">`;

    for (const field of fields) {
        const value = submissionData.get(field.name) || 'N/A';
        emailBody += `<p><strong style="text-transform: uppercase; font-size: 11px; color: #666;">${field.label}:</strong><br>${value}</p>`;
    }

    emailBody += `<hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">`;
    emailBody += `<p style="font-size: 12px; color: #888;">Submitted from IP: ${ipAddress}</p>`;

    return transporter.sendMail({
        from: `"Sandexa Form" <${config.mail.auth.user}>`,
        to: recipientEmail,
        subject: `[Sandexa] New Response: ${formName}`,
        html: `<div style="font-family: sans-serif; padding: 20px;">${emailBody}</div>`
    });
}

module.exports = {
    sendVerificationEmail,
    sendSubmissionEmail
};
