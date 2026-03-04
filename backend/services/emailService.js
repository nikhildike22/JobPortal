const nodemailer = require('nodemailer');

// Create email transporter
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Send application notification to employer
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

// Send application status update to job seeker
const sendApplicationStatusUpdate = async (applicantEmail, applicantName, jobTitle, status) => {
  try {
    const statusMessages = {
      reviewing: 'Your application is under review',
      accepted: 'Congratulations! Your application has been accepted',
      rejected: 'Thank you for your interest. Your application was not accepted',
      applied: 'Your application has been received'
    };

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: applicantEmail,
      subject: `Application Status Update - ${jobTitle}`,
      html: `
        <h2>Application Status Update</h2>
        <p>Hello ${applicantName},</p>
        <p>Your application for <strong>${jobTitle}</strong> has been updated.</p>
        <p><strong>Current Status:</strong> ${statusMessages[status] || status}</p>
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

// Send bookmark notification
const sendBookmarkConfirmation = async (userEmail, userName, jobTitle) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: userEmail,
      subject: `Job Bookmarked - ${jobTitle}`,
      html: `
        <h2>Job Bookmarked</h2>
        <p>Hello ${userName},</p>
        <p>You have successfully bookmarked the job: <strong>${jobTitle}</strong></p>
        <p>You can view your saved jobs anytime from your dashboard.</p>
        <br/>
        <p>Best regards,<br/>JobHub Team</p>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Bookmark confirmation email sent to ${userEmail}`);
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

// Send new job notification to interested users
const sendNewJobNotification = async (userEmail, userName, jobTitle, companyName, location) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: userEmail,
      subject: `New Job Opportunity - ${jobTitle}`,
      html: `
        <h2>New Job Opportunity</h2>
        <p>Hello ${userName},</p>
        <p>A new job that matches your interests has been posted!</p>
        <p><strong>Position:</strong> ${jobTitle}</p>
        <p><strong>Company:</strong> ${companyName}</p>
        <p><strong>Location:</strong> ${location}</p>
        <p>Visit your dashboard to view the full job details and apply.</p>
        <br/>
        <p>Best regards,<br/>JobHub Team</p>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`New job notification sent to ${userEmail}`);
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

// Send rating notification
const sendRatingNotification = async (userEmail, userName, rating, review, raterName) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: userEmail,
      subject: `New Rating Received - ${rating}/5 stars`,
      html: `
        <h2>New Rating Received</h2>
        <p>Hello ${userName},</p>
        <p>You have received a new rating from <strong>${raterName}</strong>!</p>
        <p><strong>Rating:</strong> ${rating}/5 stars</p>
        ${review ? `<p><strong>Review:</strong> ${review}</p>` : ''}
        <p>Log in to your profile to see the review.</p>
        <br/>
        <p>Best regards,<br/>JobHub Team</p>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Rating notification sent to ${userEmail}`);
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

module.exports = {
  sendApplicationNotification,
  sendApplicationStatusUpdate,
  sendBookmarkConfirmation,
  sendNewJobNotification,
  sendRatingNotification
};
