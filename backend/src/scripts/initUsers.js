const { auth } = require('../config/firebase');

const defaultUsers = [
  {
    email: 'admin@example.com',
    password: 'admin123',
    displayName: 'Main Admin',
    role: 'main-admin'
  },
  {
    email: 'manager@example.com',
    password: 'manager123',
    displayName: 'Admin Manager',
    role: 'admin'
  },
  {
    email: 'user@example.com',
    password: 'user123',
    displayName: 'Employer User',
    role: 'employer'
  }
];

async function createUser(userData) {
  try {
    const userRecord = await auth.createUser({
      email: userData.email,
      password: userData.password,
      displayName: userData.displayName,
      emailVerified: true
    });

    // Set custom user claims for role-based access
    await auth.setCustomUserClaims(userRecord.uid, { role: userData.role });
    
    console.log(`Successfully created user: ${userData.email} with role: ${userData.role}`);
  } catch (error) {
    if (error.code === 'auth/email-already-exists') {
      console.log(`User ${userData.email} already exists. Updating role...`);
      // Update existing user's role
      const user = await auth.getUserByEmail(userData.email);
      await auth.setCustomUserClaims(user.uid, { role: userData.role });
      console.log(`Updated role for user: ${userData.email} to ${userData.role}`);
    } else {
      console.error(`Error creating user ${userData.email}:`, error);
    }
  }
}

async function initializeUsers() {
  console.log('Starting user initialization...');
  for (const user of defaultUsers) {
    await createUser(user);
  }
  console.log('User initialization completed.');
  process.exit(0);
}

initializeUsers().catch(console.error);
