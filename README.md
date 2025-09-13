# Store Ratings Application

A full-stack web application that allows users to submit ratings for stores registered on the platform. Built with React.js frontend and Express.js backend with MySQL database.

## Features

### User Roles
- **System Administrator**: Can manage users, stores, and view analytics
- **Normal User**: Can register, login, view stores, and submit ratings
- **Store Owner**: Can view ratings and analytics for their stores

### Functionalities

#### System Administrator
- ✅ Dashboard with statistics (total users, stores, ratings)
- ✅ Add new stores, users, and admin users
- ✅ View and manage all users with filtering and sorting
- ✅ View and manage all stores with filtering and sorting
- ✅ View all ratings with filtering and sorting
- ✅ User management with role assignment

#### Normal User
- ✅ User registration and login
- ✅ View list of all registered stores
- ✅ Search stores by name and address
- ✅ Submit ratings (1-5 stars) for stores
- ✅ Modify existing ratings
- ✅ Password update functionality

#### Store Owner
- ✅ View ratings for their stores
- ✅ See average ratings and statistics
- ✅ Dashboard with store analytics

## Tech Stack

- **Frontend**: React.js, Tailwind CSS, React Router
- **Backend**: Express.js, Node.js
- **Database**: MySQL with Sequelize ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt

## Prerequisites

- Node.js (v14 or higher)
- MySQL (v8 or higher)
- npm or yarn

## Setup Instructions

### 1. Database Setup

1. Create a MySQL database named `rating_system`
2. Create a MySQL user with appropriate permissions:
   ```sql
   CREATE USER 'appuser'@'localhost' IDENTIFIED BY 'YourStrongPassword!';
   GRANT ALL PRIVILEGES ON rating_system.* TO 'appuser'@'localhost';
   FLUSH PRIVILEGES;
   ```

### 2. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the backend directory:
   ```env
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   PORT=5000
   ```

4. Update the database configuration in `backend/config/db.js` if needed:
   ```javascript
   const sequelize = new Sequelize("rating_system", "appuser", "YourStrongPassword!", {
     host: "localhost",
     dialect: "mysql",
     logging: false,
   });
   ```

5. Start the backend server:
   ```bash
   npm run dev
   ```

   The backend will be running on `http://localhost:5000`

### 3. Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

   The frontend will be running on `http://localhost:5173`

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Stores
- `GET /api/stores` - Get all stores with average ratings
- `GET /api/stores/:id` - Get store by ID
- `POST /api/stores` - Create store (admin only)
- `PUT /api/stores/:id` - Update store (admin only)
- `DELETE /api/stores/:id` - Delete store (admin only)

### Ratings
- `POST /api/ratings` - Submit/update rating
- `GET /api/ratings/store/:storeId` - Get ratings for a store
- `GET /api/ratings/mine/:storeId` - Get user's rating for a store

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/password` - Update password
- `GET /api/users/ratings` - Get user's ratings

### Admin
- `GET /api/admin/dashboard` - Get dashboard statistics
- `GET /api/admin/stores` - Get all stores (admin view)
- `GET /api/admin/users` - Get all users (admin view)
- `GET /api/admin/ratings` - Get all ratings (admin view)
- `POST /api/admin/users` - Create user (admin only)
- `PUT /api/admin/users/:id` - Update user (admin only)
- `DELETE /api/admin/users/:id` - Delete user (admin only)

## Form Validations

### Name
- Minimum: 20 characters
- Maximum: 60 characters

### Address
- Maximum: 400 characters

### Password
- Length: 8-16 characters
- Must include at least one uppercase letter
- Must include at least one special character

### Email
- Must follow standard email validation rules

## Database Schema

### Users Table
- `id` (Primary Key)
- `name` (VARCHAR 60)
- `email` (VARCHAR 100, Unique)
- `password` (VARCHAR 255, Hashed)
- `address` (VARCHAR 400)
- `role` (ENUM: 'admin', 'user', 'owner')

### Stores Table
- `id` (Primary Key)
- `name` (VARCHAR 100)
- `email` (VARCHAR 100, Unique)
- `address` (VARCHAR 400)
- `owner_id` (Foreign Key to Users)
- `created_at` (DATETIME)

### Ratings Table
- `id` (Primary Key)
- `user_id` (Foreign Key to Users)
- `store_id` (Foreign Key to Stores)
- `rating` (TINYINT, 1-5)
- `created_at` (DATETIME)
- `updated_at` (DATETIME)

## Usage

1. **Register a new user** at `/register`
2. **Login** at `/login`
3. **Access dashboards** based on user role:
   - Normal users: `/user/dashboard`
   - Store owners: `/owner/dashboard`
   - Administrators: `/admin/dashboard`

## Features Implemented

✅ Complete authentication system with JWT
✅ Role-based access control
✅ User registration and login
✅ Store management (CRUD operations)
✅ Rating system (submit, update, view)
✅ Search and filtering functionality
✅ Responsive design with Tailwind CSS
✅ Form validation on both frontend and backend
✅ Database relationships and constraints
✅ Admin dashboard with statistics
✅ User dashboard with store ratings
✅ Store owner dashboard with analytics
✅ Protected routes and unauthorized access handling

## Notes

- All tables support sorting (ascending/descending) for key fields
- Database schema follows best practices with proper relationships
- Frontend and backend follow modern development practices
- Comprehensive error handling and user feedback
- Responsive design works on all device sizes

## Troubleshooting

1. **Database Connection Issues**: Ensure MySQL is running and credentials are correct
2. **JWT Errors**: Check that JWT_SECRET is set in the .env file
3. **CORS Issues**: The backend is configured to allow all origins in development
4. **Port Conflicts**: Ensure ports 5000 (backend) and 5173 (frontend) are available

## Future Enhancements

- Email verification for user registration
- Password reset functionality
- Store image uploads
- Advanced analytics and reporting
- Real-time notifications
- Mobile app development
