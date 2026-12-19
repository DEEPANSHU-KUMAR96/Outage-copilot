import { sendEmail } from '../src/services/emailService.js';

const run = async () => {
  try {
    const result = await sendEmail({
      to: 'deepanshukumar9650@gmail.com',
      subject: 'Outage Copilot test',
      text: 'This is a test email sent from Outage Copilot.',
      html: '<p>This is a <b>test email</b> sent from Outage Copilot.</p>',
    });
    console.log('Sent:', result);
  } catch (error) {
    console.log('Failed:', error.message);
  }
};

run();