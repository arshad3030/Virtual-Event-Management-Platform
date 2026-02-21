async function sendEventRegistrationEmail(userEmail, eventTitle, eventDate) {
  // TODO: Integrate with nodemailer, SendGrid, etc.
  console.log(`[Email] Would send registration confirmation to ${userEmail} for event "${eventTitle}" on ${eventDate}`);
  return { sent: true };
}

module.exports = {
  sendEventRegistrationEmail
};
