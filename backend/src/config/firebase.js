const admin = require("firebase-admin");
require("dotenv").config();

// Initialize Firebase Admin SDK
// Initialize Firebase Admin SDK
try {
  if (!admin.apps.length) {
    console.log('DEBUG: Initializing Firebase Admin...');
    // console.log('DEBUG: Project ID:', process.env.FIREBASE_PROJECT_ID);
    // console.log('DEBUG: Client Email:', process.env.FIREBASE_CLIENT_EMAIL);
    // console.log('DEBUG: Private Key Length:', process.env.FIREBASE_PRIVATE_KEY?.length);

    let credential;
    try {
      console.log('DEBUG: Creating credential cert...');
      credential = admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n")
      });
      console.log('DEBUG: Credential cert created.');
    } catch (certError) {
      console.log('CRITICAL: Failed to create credential cert:', certError.message);
      // throw certError;
    }

    admin.initializeApp({
      credential,
      databaseURL: `https://${process.env.FIREBASE_PROJECT_ID}.firebaseio.com`
    });
    console.log('Firebase Admin SDK initialized successfully');
  } else {
    console.log('Firebase Admin SDK already initialized, reusing instance');
  }
} catch (error) {
  console.error('Firebase Admin initialization error:', error);
  // Don't exit if it's just a duplicate error that slipped through, but here we handle it.
  if (error.code !== 'app/duplicate-app') {
    // process.exit(1); // DEBUG: Temporarily disabled exit to see error
    console.error('CRITICAL: Firebase failed to initialize, but continuing for debugging.');
  }
}

// Initialize services safely
let db, auth, storage;

try {
  // Initialize Firestore with settings
  db = admin.firestore();
  db.settings({ ignoreUndefinedProperties: true });

  // Initialize Auth
  auth = admin.auth();

  // Initialize Storage
  storage = admin.storage();
} catch (err) {
  console.error('CRITICAL: Failed to initialize Firebase services (DB/Auth/Storage). Using mocks to prevent crash.');
  console.error(err);

  // Mock services to allow app to start
  const mockFn = () => { throw new Error('Firebase service not available due to initialization failure'); };
  db = { collection: () => ({ doc: () => ({ get: mockFn, set: mockFn }) }) };
  auth = { verifyIdToken: mockFn };
  storage = { bucket: () => ({ file: () => ({ save: mockFn }) }) };
}

// Export initialized services
module.exports = {
  admin,
  db,
  auth,
  storage,
  fieldValue: admin.firestore.FieldValue,
  fieldPath: admin.firestore.FieldPath,
  timestamp: admin.firestore.FieldValue.serverTimestamp
};
