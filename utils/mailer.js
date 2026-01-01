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
        <p>You requested to update your global delivery address for Sandexa forms. Please click the button below to verify your email address:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${config.baseURL}/dashboard/settings/verify-email?token=${token}" style="background-color: #238636; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">Verify Email Address</a>
        </div>
        <p style="color: #666; font-size: 14px;">Or copy and paste this link into your browser:</p>
        <p style="background: #f6f8fa; padding: 10px; border-radius: 5px; font-size: 12px; color: #333; word-break: break-all;">
          ${config.baseURL}/dashboard/settings/verify-email?token=${token}
        </p>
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
