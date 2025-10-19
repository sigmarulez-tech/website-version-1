const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  // Debug email configuration
  console.log('🔍 Email Configuration Check:');
  console.log('   EMAIL_HOST:', process.env.EMAIL_HOST);
  console.log('   EMAIL_USER:', process.env.EMAIL_USER);
  console.log('   EMAIL_PASS:', process.env.EMAIL_PASS ? '***SET***' : 'NOT SET');
  
  // Check if email configuration is properly set up
  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS || process.env.EMAIL_PASS === 'your-app-password-here' || process.env.EMAIL_PASS === 'your-16-character-app-password-here') {
    console.log('⚠️  Email configuration not set up. Using test mode...');
    
    // Create a test transporter that logs emails instead of sending them
    return {
      sendMail: async (mailOptions) => {
        console.log('📧 TEST EMAIL (not actually sent):');
        console.log('   From:', mailOptions.from);
        console.log('   To:', mailOptions.to);
        console.log('   Subject:', mailOptions.subject);
        console.log('   Content length:', mailOptions.html ? mailOptions.html.length : 0, 'characters');
        console.log('   --- Email content preview ---');
        console.log(mailOptions.html ? mailOptions.html.substring(0, 500) + '...' : 'No content');
        console.log('   --- End preview ---');
        return { messageId: 'test-' + Date.now() };
      }
    };
  }

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send booking confirmation email to customer
const sendBookingConfirmationEmail = async (booking) => {
  try {
    const transporter = createTransporter();
    
    // Always send email (either real or test mode)
    if (!transporter) {
      console.log('📧 Email skipped - transporter not available');
      return;
    }

    const mailOptions = {
      from: `"Dandeli Adventures" <${process.env.EMAIL_USER}>`,
      to: booking.email,
      subject: `Booking Confirmation - ${booking.bookingReference}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center;">
            <h1>Dandeli Adventures</h1>
            <h2>Booking Confirmation</h2>
          </div>
          
          <div style="padding: 20px; background: #f9f9f9;">
            <h3>Dear ${booking.name},</h3>
            <p>Thank you for choosing Dandeli Adventures! Your booking has been received and is being processed.</p>
            
            <div style="background: white; padding: 15px; margin: 20px 0; border-radius: 5px; border-left: 4px solid #667eea;">
              <h4>Booking Details:</h4>
              <p><strong>Booking Reference:</strong> ${booking.bookingReference}</p>
              <p><strong>Package Type:</strong> ${booking.packageType}</p>
              <p><strong>Check-in Date:</strong> ${new Date(booking.checkInDate).toLocaleDateString()}</p>
              <p><strong>Check-out Date:</strong> ${new Date(booking.checkOutDate).toLocaleDateString()}</p>
              <p><strong>Total People:</strong> ${booking.totalPeople}</p>
              ${booking.childrenUnder5 > 0 ? `<p><strong>Children (Under 5):</strong> ${booking.childrenUnder5}</p>` : ''}
              <p><strong>Total Amount:</strong> ₹${booking.totalAmount}</p>
              <p><strong>Status:</strong> <span style="color: #ffa500;">${booking.status}</span></p>
            </div>
            
            <p>We will review your booking and send you a confirmation within 24 hours. If you have any questions, please don't hesitate to contact us.</p>
            
            <div style="background: #e8f4fd; padding: 15px; margin: 20px 0; border-radius: 5px;">
              <h4>Contact Information:</h4>
              <p><strong>Phone:</strong> (+91) 8904704234, (+91) 8277385225</p>
              <p><strong>Email:</strong> dandeliadventuresoriginal@gmail.com</p>
              <p><strong>Address:</strong> Chennama Circle, Kulgi Road, Dandeli 581325</p>
            </div>
            
            <p>We look forward to welcoming you to Dandeli!</p>
            
            <p>Best regards,<br>Team Dandeli Adventures</p>
          </div>
          
          <div style="background: #333; color: white; padding: 15px; text-align: center; font-size: 12px;">
            <p>This is an automated email. Please do not reply to this message.</p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('✅ Booking confirmation email sent to:', booking.email);
  } catch (error) {
    console.error('❌ Error sending booking confirmation email:', error);
  }
};

// Send booking notification email to admin
const sendBookingNotificationEmail = async (booking) => {
  try {
    const transporter = createTransporter();
    
    // Always send email (either real or test mode)
    if (!transporter) {
      console.log('📧 Admin notification email skipped - transporter not available');
      return;
    }

    const mailOptions = {
      from: `"Dandeli Adventures" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: `New Booking Received - ${booking.bookingReference}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #ff6b6b; color: white; padding: 20px; text-align: center;">
            <h1>New Booking Alert</h1>
          </div>
          
          <div style="padding: 20px; background: #f9f9f9;">
            <h3>A new booking has been received!</h3>
            
            <div style="background: white; padding: 15px; margin: 20px 0; border-radius: 5px; border-left: 4px solid #ff6b6b;">
              <h4>Customer Details:</h4>
              <p><strong>Name:</strong> ${booking.name}</p>
              <p><strong>Email:</strong> ${booking.email}</p>
              <p><strong>Phone:</strong> ${booking.phone}</p>
              
              <h4>Booking Details:</h4>
              <p><strong>Booking Reference:</strong> ${booking.bookingReference}</p>
              <p><strong>Package Type:</strong> ${booking.packageType}</p>
              <p><strong>Check-in Date:</strong> ${new Date(booking.checkInDate).toLocaleDateString()}</p>
              <p><strong>Check-out Date:</strong> ${new Date(booking.checkOutDate).toLocaleDateString()}</p>
              <p><strong>Total People:</strong> ${booking.totalPeople}</p>
              ${booking.childrenUnder5 > 0 ? `<p><strong>Children (Under 5):</strong> ${booking.childrenUnder5}</p>` : ''}
              <p><strong>Total Amount:</strong> ₹${booking.totalAmount}</p>
              ${booking.specialRequests ? `<p><strong>Special Requests:</strong> ${booking.specialRequests}</p>` : ''}
            </div>
            
            <p>Please review and process this booking as soon as possible.</p>
            
            <div style="text-align: center; margin: 20px 0;">
              <a href="https://wa.me/918277385225?text=Hello! I received a new booking notification for booking reference: ${booking.bookingReference}. Customer: ${booking.name} (${booking.email}). Please check and confirm this booking." 
                 style="background: #25D366; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                📱 Contact on WhatsApp
              </a>
            </div>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('✅ Booking notification email sent to admin');
  } catch (error) {
    console.error('❌ Error sending booking notification email:', error);
  }
};

// Send contact form notification email
const sendContactNotificationEmail = async (contact) => {
  try {
    const transporter = createTransporter();
    
    // Always send email (either real or test mode)
    if (!transporter) {
      console.log('📧 Contact notification email skipped - transporter not available');
      return;
    }

    const mailOptions = {
      from: `"Dandeli Adventures" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: `New Contact Form Submission - ${contact.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #4ecdc4; color: white; padding: 20px; text-align: center;">
            <h1>New Contact Form Submission</h1>
          </div>
          
          <div style="padding: 20px; background: #f9f9f9;">
            <div style="background: white; padding: 15px; margin: 20px 0; border-radius: 5px; border-left: 4px solid #4ecdc4;">
              <h4>Contact Details:</h4>
              <p><strong>Name:</strong> ${contact.name}</p>
              <p><strong>Email:</strong> ${contact.email}</p>
              <p><strong>Phone:</strong> ${contact.phone}</p>
              <p><strong>Subject:</strong> ${contact.subject}</p>
              <p><strong>Message:</strong></p>
              <div style="background: #f5f5f5; padding: 10px; border-radius: 3px; margin: 10px 0;">
                ${contact.message}
              </div>
              <p><strong>Submitted:</strong> ${new Date(contact.createdAt).toLocaleString()}</p>
            </div>
            
            <p>Please respond to this inquiry as soon as possible.</p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('✅ Contact notification email sent to admin');
  } catch (error) {
    console.error('❌ Error sending contact notification email:', error);
  }
};

// Send contact confirmation email to customer
const sendContactConfirmationEmail = async (contact) => {
  try {
    const transporter = createTransporter();
    
    // Always send email (either real or test mode)
    if (!transporter) {
      console.log('📧 Contact confirmation email skipped - transporter not available');
      return;
    }

    const mailOptions = {
      from: `"Dandeli Adventures" <${process.env.EMAIL_USER}>`,
      to: contact.email,
      subject: `Thank you for contacting us - ${contact.subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center;">
            <h1>Dandeli Adventures</h1>
            <h2>Thank You for Contacting Us</h2>
          </div>
          
          <div style="padding: 20px; background: #f9f9f9;">
            <h3>Dear ${contact.name},</h3>
            <p>Thank you for reaching out to Dandeli Adventures! We have received your message and will get back to you as soon as possible.</p>
            
            <div style="background: white; padding: 15px; margin: 20px 0; border-radius: 5px; border-left: 4px solid #667eea;">
              <h4>Your Message Details:</h4>
              <p><strong>Subject:</strong> ${contact.subject}</p>
              <p><strong>Message:</strong></p>
              <div style="background: #f5f5f5; padding: 10px; border-radius: 3px; margin: 10px 0;">
                ${contact.message}
              </div>
              <p><strong>Submitted:</strong> ${new Date(contact.createdAt).toLocaleString()}</p>
            </div>
            
            <p>We typically respond within 24 hours. If you have an urgent inquiry, please feel free to call us directly.</p>
            
            <div style="background: #e8f4fd; padding: 15px; margin: 20px 0; border-radius: 5px;">
              <h4>Contact Information:</h4>
              <p><strong>Phone:</strong> (+91) 8904704234, (+91) 8277385225</p>
              <p><strong>Email:</strong> dandeliadventuresoriginal@gmail.com</p>
              <p><strong>Address:</strong> Chennama Circle, Kulgi Road, Dandeli 581325</p>
            </div>
            
            <p>We look forward to helping you plan your next adventure!</p>
            
            <p>Best regards,<br>Team Dandeli Adventures</p>
          </div>
          
          <div style="background: #333; color: white; padding: 15px; text-align: center; font-size: 12px;">
            <p>This is an automated email. Please do not reply to this message.</p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('✅ Contact confirmation email sent to:', contact.email);
  } catch (error) {
    console.error('❌ Error sending contact confirmation email:', error);
  }
};

// Send newsletter subscription confirmation
const sendNewsletterConfirmationEmail = async (subscriber) => {
  try {
    const transporter = createTransporter();
    
    // Always send email (either real or test mode)
    if (!transporter) {
      console.log('📧 Newsletter confirmation email skipped - transporter not available');
      return;
    }

    const mailOptions = {
      from: `"Dandeli Adventures" <${process.env.EMAIL_USER}>`,
      to: subscriber.email,
      subject: 'Welcome to Dandeli Adventures Newsletter!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center;">
            <h1>Welcome to Dandeli Adventures!</h1>
          </div>
          
          <div style="padding: 20px; background: #f9f9f9;">
            <h3>Dear ${subscriber.firstName || 'Adventure Seeker'},</h3>
            <p>Thank you for subscribing to our newsletter! You're now part of our adventure community.</p>
            
            <p>You'll receive updates about:</p>
            <ul>
              <li>Latest adventure packages and offers</li>
              <li>New activities and experiences</li>
              <li>Travel tips and destination guides</li>
              <li>Special discounts and promotions</li>
            </ul>
            
            <p>Get ready for exciting updates from the heart of adventure!</p>
            
            <p>Best regards,<br>Team Dandeli Adventures</p>
          </div>
          
          <div style="background: #333; color: white; padding: 15px; text-align: center; font-size: 12px;">
            <p>To unsubscribe, click <a href="#" style="color: #4ecdc4;">here</a></p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('✅ Newsletter confirmation email sent to:', subscriber.email);
  } catch (error) {
    console.error('❌ Error sending newsletter confirmation email:', error);
  }
};

module.exports = {
  sendBookingConfirmationEmail,
  sendBookingNotificationEmail,
  sendContactNotificationEmail,
  sendContactConfirmationEmail,
  sendNewsletterConfirmationEmail
};
