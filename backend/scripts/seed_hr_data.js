const { sequelize, Employee } = require('../src/models');

async function seedHR() {
    try {
        console.log("Seeding HR Data via ORM...");

        await Employee.upsert({
            employee_code: 'EMP001',
            first_name: 'Ravi',
            last_name: 'Kumar',
            email: 'ravi@gmail.com',
            phone: '9876543210',
            hire_date: '2024-01-10',
            department: 'Engineering',
            position: 'Senior',
            job_title: 'Site Engineer',
            status: 'active',
            employment_type: 'full_time',
            work_location: 'Chennai',
            shift_preference: 'morning',
            max_weekly_hours: 40,
            salary: 50000,
            emergency_contact_name: 'Suresh',
            emergency_contact_phone: '9876500000'
        });

        await Employee.upsert({
            employee_code: 'EMP002',
            first_name: 'Anita',
            last_name: 'Sharma',
            email: 'anita@gmail.com',
            phone: '9123456780',
            hire_date: '2023-06-15',
            department: 'Management',
            position: 'Manager',
            job_title: 'Project Manager',
            status: 'active',
            employment_type: 'full_time',
            work_location: 'Chennai',
            shift_preference: 'general',
            max_weekly_hours: 45,
            salary: 80000,
            emergency_contact_name: 'Rajesh',
            emergency_contact_phone: '9000000000'
        });

        console.log("HR Seed successful.");
        process.exit(0);
    } catch (e) {
        console.error("Seed failed:", e);
        process.exit(1);
    }
}

seedHR();
