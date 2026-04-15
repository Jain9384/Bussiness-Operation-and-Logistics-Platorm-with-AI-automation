
console.log("TestFirebase: Starting import...");
try {
    const { initializeApp } = require("firebase/app");
    console.log("TestFirebase: firebase/app imported");
    const { getAuth } = require("firebase/auth");
    console.log("TestFirebase: firebase/auth imported");
    console.log("TestFirebase: Success!");
} catch (e) {
    console.error("TestFirebase: Error", e);
}
export default {};
