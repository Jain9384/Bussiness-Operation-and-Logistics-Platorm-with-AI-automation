const fs = require('fs');
try {
    const errorText = fs.readFileSync('debug-output3.txt', 'utf16le');
    console.log("Error Output 3:");
    if (errorText.includes('Error occurred:')) {
        const errorSection = errorText.substring(errorText.indexOf('Error occurred:'), errorText.indexOf('Error occurred:') + 1000);
        console.log(errorSection);
    } else {
        console.log("Could not find 'Error occurred:' string");
        // Print the last 1000 chars
        console.log(errorText.substring(errorText.length - 1000));
    }
} catch (e) {
    console.error("Failed to parse", e);
}
