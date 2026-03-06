const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

const sendApplicationNotification = async (applicantName, applicantEmail, jobTitle, companyEmail) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: companyEmail,
      subject: `New Application Received - ${jobTitle}`,
      html: `
        <h2>New Job Application</h2>
        <p>You have received a new application for the position: <strong>${jobTitle}</strong></p>
        <p><strong>Applicant Details:</strong></p>
        <ul>
          <li>Name: ${applicantName}</li>
          <li>Email: ${applicantEmail}</li>
        </ul>
        <p>Please log in to your dashboard to review the application.</p>
        <br/>
        <p>Best regards,<br/>JobHub Team</p>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Application notification sent to ${companyEmail}`);
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

const sendApplicationStatusUpdate = async (applicantEmail, applicantName, jobTitle, status, interviewerName = '') => {
  try {
    const statusMessages = {
      reviewing: 'Your application is under review',
      accepted: 'Congratulations! Your application has been accepted. The employer will contact you soon.',
      rejected: 'Thank you for your interest. Unfortunately, your application was not selected this time.',
      applied: 'Your application has been received'
    };

    const statusContent = statusMessages[status] || status;
    const interviewerInfo = interviewerName ? `<p><strong>Interviewer:</strong> ${interviewerName}</p>` : '';

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: applicantEmail,
      subject: `Application Status Update - ${jobTitle}`,
      html: `
        <h2>Application Status Update</h2>
        <p>Hello ${applicantName},</p>
        <p>Your application for <strong>${jobTitle}</strong> has been updated.</p>
        <p><strong>Current Status:</strong> ${statusContent}</p>
        ${interviewerInfo}
        <p>Please log in to your account to view more details.</p>
        <br/>
        <p>Best regards,<br/>JobHub Team</p>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Status update email sent to ${applicantEmail}`);
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

const sendInterviewerAssignedNotification = async (applicantEmail, applicantName, jobTitle, interviewerName) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: applicantEmail,
      subject: `Interview Scheduled - ${jobTitle}`,
      html: `
        <h2>Interview Scheduled</h2>
        <p>Hello ${applicantName},</p>
        <p>Good news! An interviewer has been assigned to review your application for <strong>${jobTitle}</strong>.</p>
        <p><strong>Interviewer:</strong> ${interviewerName}</p>
        <p>Please check your dashboard for more details and prepare for the interview process.</p>
        <p>We wish you the best of luck!</p>
        <br/>
        <p>Best regards,<br/>JobHub Team</p>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Interviewer assigned notification sent to ${applicantEmail}`);
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

module.exports = {
  sendApplicationNotification,
  sendApplicationStatusUpdate,
  sendInterviewerAssignedNotification
};
