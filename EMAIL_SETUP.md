# Email Configuration Guide for Dandeli Adventures

## 📧 **Current Status: Test Mode**

The email system is currently running in **test mode**. This means:
- ✅ Emails are being processed and logged to console
- ❌ Emails are NOT actually sent to recipients
- 📝 You can see email content in the server console

## 🚀 **To Enable Real Email Sending:**

### **Step 1: Get Gmail App Password**

1. **Go to your Gmail account:**
   - Visit: https://myaccount.google.com/
   - Sign in with: `dandeliadventuresoriginal@gmail.com`

2. **Enable 2-Step Verification:**
   - Go to "Security" → "2-Step Verification"
   - Enable if not already active

3. **Generate App Password:**
   - Go to "Security" → "App passwords"
   - Select "Mail" as the app
   - Select "Other" as device
   - Enter "Dandeli Adventures" as the name
   - Click "Generate"
   - **Copy the 16-character password** (e.g., `abcd efgh ijkl mnop`)

### **Step 2: Update Configuration**

Edit `config.env` file:
```env
# Email Configuration (Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=dandeliadventuresoriginal@gmail.com
EMAIL_PASS=your-16-character-app-password-here
```

**Replace `your-16-character-app-password-here` with the actual app password.**

### **Step 3: Restart Server**

```bash
# Stop the server (Ctrl+C)
# Then restart
npm start
```

## 📋 **Email Types Sent:**

### **1. Customer Confirmation Email**
- **To:** Customer's email (from booking form)
- **Subject:** `Booking Confirmation - [BOOKING_REFERENCE]`
- **Content:** Booking details, reference number, contact info

### **2. Admin Notification Email**
- **To:** `dandeliadventuresoriginal@gmail.com`
- **Subject:** `New Booking Received - [BOOKING_REFERENCE]`
- **Content:** Customer details, booking information

## 🧪 **Test Mode Features:**

When email is not configured, the system:
- ✅ Logs email content to console
- ✅ Shows email preview (first 500 characters)
- ✅ Continues booking process normally
- ✅ No errors or interruptions

## 🔍 **How to Check Email Status:**

### **In Console (Test Mode):**
```
📧 TEST EMAIL (not actually sent):
   From: "Dandeli Adventures" <dandeliadventuresoriginal@gmail.com>
   To: customer@example.com
   Subject: Booking Confirmation - DA123456ABC
   Content length: 1234 characters
   --- Email content preview ---
   <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
   ...
   --- End preview ---
```

### **In Console (Real Mode):**
```
✅ Booking confirmation email sent to: customer@example.com
✅ Booking notification email sent to admin
```

## 🚨 **Troubleshooting:**

### **"Invalid credentials" error:**
- Make sure you're using the App Password, not your regular Gmail password
- Ensure 2-Step Verification is enabled
- Check that the email address is correct

### **"Less secure app access" error:**
- Use App Passwords instead of regular passwords
- App Passwords are more secure and recommended by Google

### **"Connection timeout" error:**
- Check your internet connection
- Verify Gmail SMTP settings are correct
- Try using port 465 with `secure: true`

## 📞 **Support:**

If you need help setting up email:
1. Check the console for detailed error messages
2. Verify your Gmail account settings
3. Ensure the app password is correctly copied
4. Restart the server after configuration changes

## 🎯 **Quick Test:**

After setting up email:
1. Submit a test booking
2. Check server console for email logs
3. Check your email inbox for confirmation
4. Check admin email for notification
