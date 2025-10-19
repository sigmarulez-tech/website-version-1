# Debugging Guide - API Connection Issues

## Current Status
✅ JavaScript is working  
❌ API connection failed  

## Step-by-Step Debugging

### 1. Check if Test Server is Running
- Open your browser and go to: `http://localhost:5000/api/health`
- You should see: `{"status":"success","message":"Test server is running!","timestamp":"..."}`

### 2. Test the Form with Test Server
- Open: `http://localhost:5000/form.html`
- Click "Test Connection" button
- Should show: "Test button works! JavaScript is running. ✅ API is reachable!"

### 3. Test Form Submission
- Fill out the form and submit
- Check browser console for logs
- Should show success message with booking reference "TEST123"

### 4. If Test Server Works, Check Main Server Issues

#### A. MongoDB Connection
The main server requires MongoDB. Check if MongoDB is installed and running:

**Windows:**
```bash
# Check if MongoDB service is running
services.msc
# Look for "MongoDB" service

# Or install MongoDB if not installed
# Download from: https://www.mongodb.com/try/download/community
```

**Alternative: Use MongoDB Atlas (Cloud)**
1. Go to https://www.mongodb.com/atlas
2. Create free account
3. Create cluster
4. Get connection string
5. Update `config.env`:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dandeli_adventures
```

#### B. Check Main Server Logs
```bash
# Stop test server (Ctrl+C)
# Start main server
npm run dev

# Look for error messages in terminal
```

#### C. Common Issues and Solutions

**Issue 1: MongoDB Connection Failed**
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Install/start MongoDB or use MongoDB Atlas

**Issue 2: Port Already in Use**
```
Error: listen EADDRINUSE :::5000
```
**Solution:** 
```bash
# Find process using port 5000
netstat -ano | findstr :5000
# Kill the process
taskkill /PID <process_id> /F
```

**Issue 3: Missing Dependencies**
```
Error: Cannot find module 'express'
```
**Solution:**
```bash
npm install
```

### 5. Quick Fix: Use Test Server for Now
If you want to test the form immediately without setting up MongoDB:

1. Keep the test server running: `node test-server.js`
2. Open: `http://localhost:5000/form.html`
3. Test form submission
4. Form will work but won't save to database

### 6. Full Setup with MongoDB
Once you have MongoDB running:

1. Stop test server: `Ctrl+C`
2. Start main server: `npm run dev`
3. Test form again
4. Check MongoDB for saved bookings

## Next Steps
1. Try the test server first
2. If it works, set up MongoDB
3. Switch to main server
4. Test full functionality

## Need Help?
- Check browser console (F12) for error messages
- Check terminal for server error messages
- Try the test server first to isolate the issue
