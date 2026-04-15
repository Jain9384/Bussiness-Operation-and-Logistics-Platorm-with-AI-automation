const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Configuration
const API_URL = 'http://localhost:5000/api/audit/compliance-report';
const TOKEN = 'mock_token'; // We might need a real token or bypass auth for local test if possible, 
// but simpler is to use a valid test user token if we have one.
// Alternatively, we can mock the request in a unit test style.
// For integration test, let's try to login first.

async function verifyPdfExport() {
    let token;
    try {
        console.log('1. Attempting login with default admin...');
        try {
            const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
                email: 'admin@example.com',
                password: 'password123'
            });
            token = loginResponse.data.data.token;
            console.log('   Login successful.');
        } catch (e) {
            console.log('   Login failed. Attempting registration...');
            const rand = Math.floor(Math.random() * 10000);
            const regResponse = await axios.post('http://localhost:5000/api/auth/register', {
                email: `tester${rand}@example.com`,
                password: 'password123',
                firstName: 'Test',
                lastName: 'User'
            });
            token = regResponse.data.data.token;
            console.log('   Registration successful. Token received.');
        }

        console.log('2. Requesting PDF Report...');
        const today = new Date();
        const lastWeek = new Date(today);
        lastWeek.setDate(today.getDate() - 7);

        const params = {
            start_date: lastWeek.toISOString().split('T')[0],
            end_date: today.toISOString().split('T')[0],
            format: 'pdf'
        };

        const response = await axios.get(API_URL, {
            params,
            headers: { Authorization: `Bearer ${token}` },
            responseType: 'arraybuffer'
        });

        console.log('   Response Status:', response.status);
        console.log('   Content-Type:', response.headers['content-type']);
        console.log('   Content-Length:', response.headers['content-length']);

        if (response.headers['content-type'] === 'application/pdf') {
            console.log('   ✅ Success: Content-Type is valid PDF.');

            const outputPath = path.join(__dirname, 'test_report.pdf');
            fs.writeFileSync(outputPath, response.data);
            console.log(`   ✅ PDF saved to ${outputPath}`);

            const pdfHeader = response.data.slice(0, 4).toString();
            if (pdfHeader === '%PDF') {
                console.log('   ✅ File signature matches PDF.');
            } else {
                console.error('   ❌ File signature does NOT match PDF:', pdfHeader);
            }
        } else {
            console.error('   ❌ Error: Content-Type is NOT application/pdf. Got:', response.headers['content-type']);
        }

    } catch (error) {
        console.error('❌ verification failed:', error.message);
        if (error.response) {
            console.error('   Status:', error.response.status);
            console.error('   Data:', error.response.data.toString());
        }
    }
}

verifyPdfExport();
