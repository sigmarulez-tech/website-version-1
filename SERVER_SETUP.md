# Dandeli Adventures Server Setup Guide

## 🚀 Quick Start

### Option 1: Using Batch Files (Windows)
1. **Double-click `start.bat`** for production mode
2. **Double-click `dev.bat`** for development mode with auto-restart

### Option 2: Using Command Line
```bash
# Install dependencies (first time only)
npm install

# Start in production mode
npm start

# Start in development mode (with auto-restart)
npm run dev
```

## 📋 Prerequisites

### Required Software
1. **Node.js** (version 14 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **MongoDB** (optional - server will work without it)
   - Download from: https://www.mongodb.com/try/download/community
   - Or use MongoDB Atlas (cloud service)

### Optional: MongoDB Setup
If you want to use the database features:

1. **Install MongoDB locally:**
   ```bash
   # Start MongoDB service
   mongod
   ```

2. **Or use MongoDB Atlas (cloud):**
   - Sign up at https://www.mongodb.com/atlas
   - Get connection string and update `config.env`

## ⚙️ Configuration

### Environment Variables
The server uses `config.env` file. Key settings:

```env
PORT=5000                    # Server port
NODE_ENV=development         # Environment mode
MONGODB_URI=mongodb://127.0.0.1:27017/dandeli_adventures
```

### Email Configuration (Optional)
To enable email notifications, update in `config.env`:
```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

## 🌐 Accessing the Application

Once the server is running:

- **Website:** http://localhost:5000
- **API Health Check:** http://localhost:5000/api/health
- **Booking Form:** http://localhost:5000/form.html

## 🔧 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Change port in config.env
   PORT=5001
   ```

2. **MongoDB Connection Error**
   - Server will continue without database
   - Check if MongoDB is running: `mongod`
   - Or update MONGODB_URI in config.env

3. **Network Error**
   - Server now listens on all interfaces (0.0.0.0)
   - CORS is configured for localhost
   - Check firewall settings

4. **Email Configuration Error**
   - Emails are optional and will be skipped if not configured
   - Update EMAIL_PASS in config.env with your Gmail app password
   - Or leave as is for development (emails will be skipped)

5. **Dependencies Missing**
   ```bash
   npm install
   ```

6. **"Something went wrong" Error**
   - This was caused by email configuration issues
   - Now fixed - emails are optional and non-blocking
   - Check console for detailed error messages

### Development Tips

- Use `npm run dev` for auto-restart on file changes
- Check console output for error messages
- API endpoints are prefixed with `/api/`
- Static files are served from root directory

## 📁 Project Structure

```
Dandeli/
├── server.js              # Main server file
├── config.env             # Environment configuration
├── package.json           # Dependencies
├── routes/                # API routes
├── models/                # Database models
├── middleware/            # Custom middleware
├── utils/                 # Utility functions
└── [HTML/CSS/JS files]   # Frontend files
```

## 🚀 Deployment

For production deployment:

1. Set `NODE_ENV=production` in config.env
2. Update CORS origins in server.js
3. Use a process manager like PM2
4. Set up proper MongoDB connection
5. Configure email settings

## 📞 Support

If you encounter issues:
1. Check the console output for error messages
2. Verify all prerequisites are installed
3. Ensure MongoDB is running (if using database features)
4. Check firewall and network settings
