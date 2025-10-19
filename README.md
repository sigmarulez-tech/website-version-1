# Dandeli Adventures Backend API

A comprehensive Node.js backend API for the Dandeli Adventures tourism website. This backend provides all the necessary functionality to support the frontend template including booking management, content management, admin panel, and more.

## 🚀 Features

### Core Functionality
- **Booking Management** - Complete booking system with email notifications
- **Contact Form Handling** - Contact form submissions with admin notifications
- **Content Management** - Activities, resorts, blog posts, testimonials
- **Newsletter System** - Email subscription management
- **Admin Panel** - Role-based admin system with permissions
- **Email Notifications** - Automated email sending for bookings and inquiries

### Technical Features
- **RESTful API** - Well-structured REST endpoints
- **Authentication & Authorization** - JWT-based auth with role-based permissions
- **Data Validation** - Comprehensive input validation using express-validator
- **Error Handling** - Centralized error handling with detailed error messages
- **Security** - Helmet, CORS, rate limiting, and other security measures
- **Database** - MongoDB with Mongoose ODM
- **Email Service** - Nodemailer integration for automated emails

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn**

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd dandeli-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   - Copy `config.env` and update the values:
   ```bash
   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # MongoDB Configuration
   MONGODB_URI=mongodb://localhost:27017/dandeli_adventures

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRE=30d

   # Email Configuration (Gmail)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=dandeliadventuresoriginal@gmail.com
   EMAIL_PASS=your-app-password-here

   # File Upload Configuration
   UPLOAD_PATH=./uploads
   MAX_FILE_SIZE=5242880

   # Rate Limiting
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   ```

4. **Start MongoDB**
   ```bash
   # Start MongoDB service
   mongod
   ```

5. **Run the application**
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

## 📚 API Endpoints

### Public Endpoints

#### Bookings
- `POST /api/bookings` - Create new booking
- `GET /api/bookings` - Get all bookings (admin only)

#### Contact
- `POST /api/contact` - Submit contact form
- `GET /api/contact` - Get all contacts (admin only)

#### Activities
- `GET /api/activities` - Get all activities
- `GET /api/activities/featured` - Get featured activities
- `GET /api/activities/:id` - Get single activity

#### Resorts
- `GET /api/resorts` - Get all resorts
- `GET /api/resorts/featured` - Get featured resorts
- `GET /api/resorts/:id` - Get single resort

#### Blog
- `GET /api/blog` - Get all published blog posts
- `GET /api/blog/featured` - Get featured blog posts
- `GET /api/blog/:slug` - Get blog post by slug

#### Testimonials
- `GET /api/testimonials` - Get all testimonials
- `GET /api/testimonials/featured` - Get featured testimonials
- `POST /api/testimonials` - Submit new testimonial

#### Newsletter
- `POST /api/newsletter` - Subscribe to newsletter
- `POST /api/newsletter/unsubscribe` - Unsubscribe from newsletter

#### Admin Authentication
- `POST /api/admin/login` - Admin login
- `GET /api/admin/profile` - Get admin profile (protected)
- `PUT /api/admin/profile` - Update admin profile (protected)

### Protected Endpoints (Admin Only)

#### Admin Management
- `POST /api/admin/register` - Register new admin (super admin only)
- `GET /api/admin` - Get all admins (super admin only)
- `PUT /api/admin/:id` - Update admin (super admin only)
- `DELETE /api/admin/:id` - Delete admin (super admin only)

#### Content Management
- `POST /api/activities` - Create activity
- `PUT /api/activities/:id` - Update activity
- `DELETE /api/activities/:id` - Delete activity

- `POST /api/resorts` - Create resort
- `PUT /api/resorts/:id` - Update resort
- `DELETE /api/resorts/:id` - Delete resort

- `POST /api/blog` - Create blog post
- `PUT /api/blog/:id` - Update blog post
- `DELETE /api/blog/:id` - Delete blog post

#### Booking Management
- `PUT /api/bookings/:id/status` - Update booking status
- `GET /api/bookings/stats/overview` - Get booking statistics

#### Contact Management
- `PUT /api/contact/:id/status` - Update contact status
- `GET /api/contact/stats/overview` - Get contact statistics

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. To access protected endpoints:

1. **Login** to get a token:
   ```bash
   POST /api/admin/login
   {
     "email": "admin@example.com",
     "password": "password123"
   }
   ```

2. **Include the token** in the Authorization header:
   ```
   Authorization: Bearer <your-jwt-token>
   ```

## 👥 Admin Roles & Permissions

### Super Admin
- Full access to all features
- Can create, edit, and delete other admins
- Can manage all content and bookings

### Admin
- Can manage bookings, content, and contacts
- Cannot manage other admins
- Limited access to settings

### Manager
- Can view and edit bookings
- Can manage content
- Cannot delete records

### Editor
- Can only edit content
- Cannot manage bookings or users

## 📧 Email Configuration

To enable email notifications, configure your Gmail account:

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate an App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a password for "Mail"
3. **Update config.env** with your email and app password

## 🗄️ Database Models

### Booking
- Customer information (name, email, phone)
- Booking details (dates, people, package type)
- Status tracking (pending, confirmed, cancelled, completed)
- Payment status and booking reference

### Contact
- Contact form submissions
- Status tracking (new, read, replied, closed)
- Priority levels and source tracking

### Activity
- Water activities and adventure sports
- Pricing, duration, difficulty levels
- Images, descriptions, and availability

### Resort
- Accommodation options (resorts, homestays, hotels)
- Room types, amenities, and policies
- Pricing and availability

### Blog
- Blog posts with categories and tags
- SEO-friendly slugs and meta data
- View tracking and featured posts

### Testimonial
- Customer reviews and ratings
- Experience types and verification status
- Featured testimonials

### Newsletter
- Email subscription management
- Subscription preferences and status
- Unsubscribe functionality

### Admin
- Role-based user management
- Permission system
- Account security features

## 🚀 Deployment

### Production Setup

1. **Environment Variables**
   - Set `NODE_ENV=production`
   - Use a strong `JWT_SECRET`
   - Configure production MongoDB URI
   - Set up production email credentials

2. **Security**
   - Enable HTTPS
   - Configure CORS for your domain
   - Set up proper rate limiting
   - Use environment variables for sensitive data

3. **Database**
   - Set up MongoDB Atlas or production MongoDB
   - Configure database backups
   - Set up monitoring

4. **Process Management**
   ```bash
   # Using PM2
   npm install -g pm2
   pm2 start server.js --name "dandeli-backend"
   pm2 startup
   pm2 save
   ```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## 📝 API Documentation

### Request/Response Format

All API responses follow this format:
```json
{
  "success": true/false,
  "message": "Optional message",
  "data": {},
  "error": "Error message if success is false"
}
```

### Error Handling

The API returns appropriate HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

### Pagination

List endpoints support pagination:
```
GET /api/activities?page=1&limit=10
```

Response includes pagination info:
```json
{
  "success": true,
  "count": 10,
  "total": 50,
  "page": 1,
  "pages": 5,
  "data": []
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Email: dandeliadventuresoriginal@gmail.com
- Phone: (+91) 8904704234, (+91) 8277385225

## 🔄 Updates

### Version 1.0.0
- Initial release
- Complete booking system
- Admin panel with role-based permissions
- Email notifications
- Content management system
- Newsletter functionality
