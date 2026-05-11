const nodemailer = require("nodemailer");

// CREATE TRANSPORTER
const transporter = nodemailer.createTransport({

  host: "smtp.gmail.com",

  port: 587,

  secure: false,

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },

  tls: {
    rejectUnauthorized: false,
  },

  family: 4, // FORCE IPv4
});

// SEND WELCOME EMAIL
const sendWelcomeEmail = async (
  userEmail,
  firstName
) => {

  try {

    console.log(
      "Sending Email To:",
      userEmail
    );

    const mailOptions = {

      from: process.env.EMAIL_USER,

      to: userEmail,

      subject: "Welcome to SecureX 🔐",

      html: `
        <div style="
          font-family: Arial;
          padding: 20px;
          background: #0f172a;
          color: white;
        ">

          <h1 style="color:#22c55e;">
            Welcome to SecureX 🚀
          </h1>

          <p>
            Hello <b>${firstName}</b>,
          </p>

          <p>
            Your registration was completed successfully.
          </p>

          <p>
            Thank you for joining SecureX —
            your cybersecurity partner.
          </p>

          <div style="
            margin-top:20px;
            padding:15px;
            background:#111827;
            border-radius:10px;
          ">

            <h3>Available Features:</h3>

            <ul>
              <li>Password Security Check</li>
              <li>Email Breach Detection</li>
              <li>Phishing Intelligence</li>
              <li>Device/IP Monitoring</li>
              <li>Security Habits Evaluation</li>
            </ul>

          </div>

          <p style="margin-top:25px;">
            Stay secure 🔒
          </p>

          <h3>
            — Team SecureX
          </h3>

        </div>
      `,
    };

    // SEND EMAIL
    await transporter.sendMail(mailOptions);

    console.log(
      "Welcome Email Sent Successfully ✅"
    );

  } catch (error) {

    console.log(
      "Email Sending Error ❌",
      error
    );
  }
};

module.exports = sendWelcomeEmail;