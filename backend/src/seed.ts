import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Student, Faculty, Admin, Course, Section, Prerequisite } from './models';

dotenv.config();

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI!);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await Student.deleteMany({});
    await Faculty.deleteMany({});
    await Admin.deleteMany({});
    await Course.deleteMany({});
    await Section.deleteMany({});
    await Prerequisite.deleteMany({});
    console.log('Cleared existing data...');

    // Create admin
    const admin = new Admin({
      adminId: 'ADM001',
      name: 'System Administrator',
      email: process.env.ADMIN_EMAIL || 'admin@university.edu',
      password: process.env.ADMIN_PASSWORD || 'admin123',
      role: 'super'
    });
    await admin.save();
    console.log('Created admin:', admin.email);

    // Create faculty
    const faculty1 = new Faculty({
      facultyId: 'FAC001',
      name: 'Dr. Sarah Johnson',
      email: 'sarah.johnson@university.edu',
      password: 'faculty123',
      department: 'Computer Science',
      coursesTaught: []
    });

    const faculty2 = new Faculty({
      facultyId: 'FAC002',
      name: 'Prof. Michael Chen',
      email: 'michael.chen@university.edu',
      password: 'faculty123',
      department: 'Computer Science',
      coursesTaught: []
    });

    const faculty3 = new Faculty({
      facultyId: 'FAC003',
      name: 'Dr. Emily Rodriguez',
      email: 'emily.rodriguez@university.edu',
      password: 'faculty123',
      department: 'Mathematics',
      coursesTaught: []
    });

    await Promise.all([faculty1.save(), faculty2.save(), faculty3.save()]);
    console.log('Created faculty members');

    // Create students
    const student1 = new Student({
      rollNo: 'CS2021001',
      name: 'John Doe',
      email: 'john.doe@student.university.edu',
      password: 'student123',
      department: 'Computer Science',
      year: 3,
      creditsRegistered: 0,
      completedCourses: ['CS101', 'CS102', 'MATH201', 'MATH202']
    });

    const student2 = new Student({
      rollNo: 'CS2021002',
      name: 'Jane Smith',
      email: 'jane.smith@student.university.edu',
      password: 'student123',
      department: 'Computer Science',
      year: 3,
      creditsRegistered: 0,
      completedCourses: ['CS101', 'CS102', 'MATH201']
    });

    const student3 = new Student({
      rollNo: 'CS2021003',
      name: 'Alex Brown',
      email: 'alex.brown@student.university.edu',
      password: 'student123',
      department: 'Computer Science',
      year: 2,
      creditsRegistered: 0,
      completedCourses: ['CS101']
    });

    await Promise.all([student1.save(), student2.save(), student3.save()]);
    console.log('Created students');

    // Create courses
    const course1 = new Course({
      courseId: 'CS301',
      title: 'Data Structures and Algorithms',
      credits: 4,
      instructorId: faculty1._id,
      maxCapacity: 60,
      schedule: {
        day: 'Monday',
        startTime: '09:00',
        endTime: '11:00'
      },
      description: 'Advanced data structures and algorithm analysis',
      department: 'Computer Science'
    });

    const course2 = new Course({
      courseId: 'CS302',
      title: 'Database Systems',
      credits: 3,
      instructorId: faculty2._id,
      maxCapacity: 50,
      schedule: {
        day: 'Tuesday',
        startTime: '10:00',
        endTime: '12:00'
      },
      description: 'Database design and implementation',
      department: 'Computer Science'
    });

    const course3 = new Course({
      courseId: 'CS303',
      title: 'Software Engineering',
      credits: 4,
      instructorId: faculty1._id,
      maxCapacity: 45,
      schedule: {
        day: 'Wednesday',
        startTime: '14:00',
        endTime: '16:00'
      },
      description: 'Software development methodologies and practices',
      department: 'Computer Science'
    });

    const course4 = new Course({
      courseId: 'MATH301',
      title: 'Linear Algebra',
      credits: 3,
      instructorId: faculty3._id,
      maxCapacity: 40,
      schedule: {
        day: 'Thursday',
        startTime: '09:00',
        endTime: '11:00'
      },
      description: 'Vector spaces, linear transformations, and eigenvalues',
      department: 'Mathematics'
    });

    const course5 = new Course({
      courseId: 'CS401',
      title: 'Machine Learning',
      credits: 4,
      instructorId: faculty2._id,
      maxCapacity: 35,
      schedule: {
        day: 'Friday',
        startTime: '10:00',
        endTime: '12:00'
      },
      description: 'Introduction to machine learning algorithms',
      department: 'Computer Science'
    });

    await Promise.all([
      course1.save(),
      course2.save(),
      course3.save(),
      course4.save(),
      course5.save()
    ]);
    console.log('Created courses');

    // Update faculty courses taught
    await Faculty.findByIdAndUpdate(faculty1._id, {
      coursesTaught: ['CS301', 'CS303']
    });
    await Faculty.findByIdAndUpdate(faculty2._id, {
      coursesTaught: ['CS302', 'CS401']
    });
    await Faculty.findByIdAndUpdate(faculty3._id, {
      coursesTaught: ['MATH301']
    });

    // Create sections
    const section1 = new Section({
      sectionId: 'CS301-A',
      courseId: 'CS301',
      room: 'CS-101',
      timing: {
        day: 'Monday',
        startTime: '09:00',
        endTime: '11:00'
      },
      instructor: faculty1._id,
      seatsRemaining: 60,
      maxSeats: 60,
      semester: 'Fall-2024'
    });

    const section2 = new Section({
      sectionId: 'CS302-A',
      courseId: 'CS302',
      room: 'CS-102',
      timing: {
        day: 'Tuesday',
        startTime: '10:00',
        endTime: '12:00'
      },
      instructor: faculty2._id,
      seatsRemaining: 50,
      maxSeats: 50,
      semester: 'Fall-2024'
    });

    const section3 = new Section({
      sectionId: 'CS303-A',
      courseId: 'CS303',
      room: 'CS-103',
      timing: {
        day: 'Wednesday',
        startTime: '14:00',
        endTime: '16:00'
      },
      instructor: faculty1._id,
      seatsRemaining: 45,
      maxSeats: 45,
      semester: 'Fall-2024'
    });

    const section4 = new Section({
      sectionId: 'MATH301-A',
      courseId: 'MATH301',
      room: 'MATH-201',
      timing: {
        day: 'Thursday',
        startTime: '09:00',
        endTime: '11:00'
      },
      instructor: faculty3._id,
      seatsRemaining: 40,
      maxSeats: 40,
      semester: 'Fall-2024'
    });

    const section5 = new Section({
      sectionId: 'CS401-A',
      courseId: 'CS401',
      room: 'CS-104',
      timing: {
        day: 'Friday',
        startTime: '10:00',
        endTime: '12:00'
      },
      instructor: faculty2._id,
      seatsRemaining: 35,
      maxSeats: 35,
      semester: 'Fall-2024'
    });

    await Promise.all([
      section1.save(),
      section2.save(),
      section3.save(),
      section4.save(),
      section5.save()
    ]);
    console.log('Created sections');

    // Create prerequisites
    const prerequisite1 = new Prerequisite({
      courseId: 'CS302',
      requiredCourseId: 'CS101'
    });

    const prerequisite2 = new Prerequisite({
      courseId: 'CS401',
      requiredCourseId: 'CS301'
    });

    const prerequisite3 = new Prerequisite({
      courseId: 'CS401',
      requiredCourseId: 'MATH301'
    });

    await Promise.all([
      prerequisite1.save(),
      prerequisite2.save(),
      prerequisite3.save()
    ]);
    console.log('Created prerequisites');

    console.log('\n=== SEED DATA SUMMARY ===');
    console.log('Admin:', admin.email);
    console.log('Faculty:', await Faculty.countDocuments());
    console.log('Students:', await Student.countDocuments());
    console.log('Courses:', await Course.countDocuments());
    console.log('Sections:', await Section.countDocuments());
    console.log('Prerequisites:', await Prerequisite.countDocuments());
    console.log('\nSeed data created successfully!');
    console.log('\nLogin credentials:');
    console.log('Admin: admin@university.edu / admin123');
    console.log('Faculty: sarah.johnson@university.edu / faculty123');
    console.log('Student: john.doe@student.university.edu / student123');

  } catch (error) {
    console.error('Seeding error:', error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

seedData();
