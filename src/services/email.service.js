const nodemailer = require('nodemailer');

let transporter = null;

async function getTestTransporter() {
  if (transporter) return transporter;

  const testAccount = await nodemailer.createTestAccount();
  transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });

  console.log('[Email] Ethereal test account created for testing - no real emails sent');
  return transporter;
}

async function sendEventRegistrationEmail(userEmail, eventTitle, eventDate) {
  const transport = await getTestTransporter();

  const info = await transport.sendMail({
    from: '"Virtual Event Platform" <noreply@virtualevents.test>',
    to: userEmail,
    subject: `Registration Confirmed: ${eventTitle}`,
    text: `You have successfully registered for "${eventTitle}" scheduled for ${eventDate}. We look forward to seeing you!`,
    html: `
      <h2>Event Registration Confirmed</h2>
      <p>You have successfully registered for <strong>${eventTitle}</strong>.</p>
      <p><strong>Date:</strong> ${eventDate}</p>
      <p>We look forward to seeing you!</p>
    `
  });

  const previewUrl = nodemailer.getTestMessageUrl(info);
  console.log(`[Email] Test email sent! Preview at: ${previewUrl}`);

  return { sent: true, previewUrl };
}

module.exports = {
  sendEventRegistrationEmail
};
