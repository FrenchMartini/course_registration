# Course Registration System

A full-stack MERN (MongoDB, Express, React, Node.js) application built with TypeScript for managing course registrations in an educational institution.

## Features

### Backend Features
- **Authentication & Authorization**: JWT-based auth for students, faculty, and admins
- **Database Integrity**: Comprehensive validation with MongoDB transactions
- **Business Logic**:
  - Prerequisite checking before registration
  - Time conflict detection
  - Credit limit enforcement (max 24 credits per semester)
  - Seat availability with atomic updates
  - Duplicate registration prevention

### Frontend Features
- **Modern UI**: Built with React 19, TypeScript, and Tailwind CSS
- **Role-based Access**: Different interfaces for students, faculty, and admins
- **Real-time Updates**: React Query for efficient data fetching and caching
- **Responsive Design**: Mobile-friendly interface
- **Form Validation**: Zod schema validation with React Hook Form

### User Roles

#### Students
- Browse available courses
- Register for courses with automatic validation
- View registration history and schedule
- Drop courses

#### Faculty
- View assigned sections
- Monitor enrollment
- Manage section details

#### Admins
- Manage all courses and sections
- View system statistics
- Manage student records
- Control system settings

## Tech Stack

### Backend
- **Node.js** with Express.js
- **TypeScript** for type safety
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Bcrypt** for password hashing
- **Express Validator** for input validation

### Frontend
- **React 19** with TypeScript
- **Vite** for fast development
- **Tailwind CSS** for styling
- **React Router** for navigation
- **React Query** for state management
- **React Hook Form** with Zod validation
- **Axios** for API calls

## Project Structure

```
course_reg/
├── backend/
│   ├── src/
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # Express routes
│   │   ├── controllers/     # Business logic
│   │   ├── middleware/      # Auth & validation
│   │   ├── utils/           # Helper functions
│   │   ├── types/           # TypeScript interfaces
│   │   └── seed.ts          # Sample data
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API service layer
│   │   ├── types/           # TypeScript interfaces
│   │   └── utils/           # Helper functions
│   ├── package.json
│   └── tailwind.config.js
└── package.json             # Monorepo configuration
```

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- npm or pnpm

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd course_reg
   ```

2. **Install dependencies**
   ```bash
   npm run install:all
   ```

3. **Environment Setup**

   **Backend (.env)**
   ```bash
   cp backend/env.example backend/.env
   ```
   
   Edit `backend/.env`:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/course_registration
   JWT_SECRET=your_jwt_secret_key_here_make_it_long_and_secure
   JWT_EXPIRE=7d
   ADMIN_EMAIL=admin@university.edu
   ADMIN_PASSWORD=admin123
   ```

   **Frontend (.env)**
   ```bash
   cp frontend/env.example frontend/.env
   ```
   
   Edit `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

4. **Seed the database**
   ```bash
   npm run seed
   ```

5. **Start the development servers**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend server on http://localhost:5000
   - Frontend development server on http://localhost:5173

## API Endpoints

### Authentication
- `POST /api/auth/student/login` - Student login
- `POST /api/auth/faculty/login` - Faculty login
- `POST /api/auth/admin/login` - Admin login
- `GET /api/auth/me` - Get current user

### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:courseId` - Get course by ID
- `POST /api/courses` - Create course (Admin only)
- `PUT /api/courses/:courseId` - Update course (Admin only)
- `DELETE /api/courses/:courseId` - Delete course (Admin only)

### Sections
- `GET /api/sections` - Get all sections
- `GET /api/sections/:sectionId` - Get section by ID
- `POST /api/sections` - Create section (Faculty/Admin)
- `PUT /api/sections/:sectionId` - Update section (Faculty/Admin)
- `DELETE /api/sections/:sectionId` - Delete section (Admin only)

### Registration
- `POST /api/registration/register` - Register for course (Student only)
- `DELETE /api/registration/:id` - Drop course (Student only)
- `GET /api/registration/my-registrations` - Get student's registrations

### Students
- `GET /api/students/profile` - Get student profile
- `GET /api/students` - Get all students (Admin/Faculty)
- `GET /api/students/:id` - Get student by ID (Admin/Faculty)
- `POST /api/students` - Create student (Admin only)
- `PUT /api/students/:id` - Update student (Admin only)

## Database Schema

### Student
```typescript
{
  rollNo: string (unique)
  name: string
  email: string (unique)
  password: string (hashed)
  department: string
  year: number (1-5)
  creditsRegistered: number
  completedCourses: string[]
}
```

### Faculty
```typescript
{
  facultyId: string (unique)
  name: string
  email: string (unique)
  password: string (hashed)
  department: string
  coursesTaught: string[]
}
```

### Course
```typescript
{
  courseId: string (unique)
  title: string
  credits: number (1-6)
  instructorId: ObjectId (Faculty ref)
  maxCapacity: number
  schedule: {
    day: string
    startTime: string
    endTime: string
  }
  department: string
}
```

### Section
```typescript
{
  sectionId: string (unique)
  courseId: string (Course ref)
  room: string
  timing: {
    day: string
    startTime: string
    endTime: string
  }
  instructor: ObjectId (Faculty ref)
  seatsRemaining: number
  maxSeats: number
  semester: string
}
```

### Registration
```typescript
{
  studentId: ObjectId (Student ref)
  courseId: string (Course ref)
  sectionId: ObjectId (Section ref)
  semester: string
  timestamp: Date
  status: 'registered' | 'dropped'
}
```

## Demo Credentials

After running the seed script, you can use these credentials:

### Student
- Email: `john.doe@student.university.edu`
- Password: `student123`

### Faculty
- Email: `sarah.johnson@university.edu`
- Password: `faculty123`

### Admin
- Email: `admin@university.edu`
- Password: `admin123`

## Business Rules

1. **Prerequisites**: Students must complete prerequisite courses before registering
2. **Time Conflicts**: Students cannot register for courses with overlapping schedules
3. **Credit Limit**: Maximum 24 credits per semester per student
4. **Seat Availability**: Registration only allowed if seats are available
5. **Duplicate Prevention**: Students cannot register for the same course twice
6. **Atomic Operations**: All registration operations use MongoDB transactions

## Development

### Running Tests
```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test
```

### Building for Production
```bash
npm run build
```

### Linting
```bash
npm run lint
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@university.edu or create an issue in the repository.