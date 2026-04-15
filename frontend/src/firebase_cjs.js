const { initializeApp } = require("firebase/app");
const { getAuth } = require("firebase/auth");
const { getFirestore } = require("firebase/firestore");
const { getStorage } = require("firebase/storage");

const firebaseConfig = {
    apiKey: "AIzaSyDwZJ1ymSgoHJ4p4iEIRlkMZZR6bfMEBnY",
    authDomain: "genai-logistics-platform.firebaseapp.com",
    projectId: "genai-logistics-platform",
    storageBucket: "genai-logistics-platform.firebasestorage.app",
    messagingSenderId: "942880174378",
    appId: "1:942880174378:web:8662e4425c355261536e53",
    measurementId: "G-M4V9Z18QTY"
};

console.log("Firebase (Root CJS): Initializing App...");
const app = initializeApp(firebaseConfig);
console.log("Firebase (Root CJS): App initialized", app);

console.log("Firebase (Root CJS): Getting Auth...");
const auth = getAuth(app);
console.log("Firebase (Root CJS): Auth initialized", auth);

const db = getFirestore(app);
const storage = getStorage(app);

module.exports = { app, auth, db, storage, default: app };
