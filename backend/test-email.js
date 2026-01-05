import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: 'chinnuabhishek123@gmail.com',
    pass: 'btyj ydbu fdln wvst' // Your Gmail App Password
  },
  tls: {
    rejectUnauthorized: false
  }
});

async function sendTestEmail() {
  try {
    const mailOptions = {
      from: 'chinnuabhishek123@gmail.com',
      to: 'abhishek.guda123@gmail.com',
      subject: 'Test Email - Analytics Edge OTP System',
      text: `Hello! This is a test email from your Analytics Edge application.

Your OTP system is working correctly!

Test OTP Code: 123456

If you received this email, the authentication system is properly configured.

Best regards,
Analytics Edge Team`
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Test email sent successfully!');
    console.log('Message ID:', result.messageId);
    console.log('Preview URL:', nodemailer.getTestMessageUrl(result));
  } catch (error) {
    console.error('❌ Error sending test email:', error.message);
  }
}

sendTestEmail();
