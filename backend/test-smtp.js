// Test SMTP connection directly with nodemailer
require('dotenv').config();
const nodemailer = require('nodemailer');

async function testSMTP() {
    console.log('🧪 Testing SMTP Connection\n');
    console.log('Configuration:');
    console.log('  Host:', process.env.SMTP_HOST);
    console.log('  Port:', process.env.SMTP_PORT);
    console.log('  Secure:', process.env.SMTP_SECURE);
    console.log('  User:', process.env.SMTP_USER);
    console.log('  Password:', process.env.SMTP_PASSWORD ? '***' + process.env.SMTP_PASSWORD.slice(-4) : 'NOT SET');
    console.log('');

    try {
        // Create transporter with exact .env settings
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: parseInt(process.env.SMTP_PORT),
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASSWORD
            },
            tls: {
                rejectUnauthorized: false
            }
        });

        console.log('1️⃣  Verifying SMTP connection...');
        await transporter.verify();
        console.log('   ✅ SMTP Connection verified successfully!\n');

        console.log('2️⃣  Sending test email...');
        const info = await transporter.sendMail({
            from: process.env.SMTP_FROM || process.env.SMTP_USER,
            to: 'johnjain2002@gmail.com',
            subject: '🧪 Test Email from Logistics Platform',
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2 style="color: #4CAF50;">✅ SMTP is Working!</h2>
                    <p>This is a test email from your Logistics Platform.</p>
                    <p>If you received this, your SMTP configuration is correct!</p>
                    <hr>
                    <p style="color: #666; font-size: 12px;">
                        Sent at: ${new Date().toLocaleString()}<br>
                        From: ${process.env.SMTP_USER}<br>
                        Via: ${process.env.SMTP_HOST}:${process.env.SMTP_PORT}
                    </p>
                </div>
            `
        });

        console.log('   ✅ Email sent successfully!');
        console.log('   Message ID:', info.messageId);
        console.log('   Response:', info.response);
        console.log('');
        console.log('═══════════════════════════════════════════════════');
        console.log('✅ SUCCESS! SMTP is working correctly!');
        console.log('═══════════════════════════════════════════════════');
        console.log('\n📬 Check your inbox: johnjain2002@gmail.com\n');

    } catch (error) {
        console.error('\n❌ SMTP ERROR:');
        console.error('   Error Code:', error.code);
        console.error('   ErrorMessage:', error.message);
        console.error('');

        if (error.code === 'EAUTH') {
            console.error('🔐 Authentication Failed!');
            console.error('   Possible causes:');
            console.error('   1. Gmail App Password is incorrect');
            console.error('   2. Gmail App Password has expired');
            console.error('   3. 2-Step Verification is disabled');
            console.error('');
            console.error('   How to fix:');
            console.error('   1. Go to: https://myaccount.google.com/apppasswords');
            console.error('   2. Generate a NEW app password');
            console.error('   3. Update SMTP_PASSWORD in .env file');
            console.error('   4. Restart backend server\n');
        } else if (error.code === 'ECONNECTION' || error.code === 'ETIMEDOUT') {
            console.error('🌐 Connection Failed!');
            console.error('   Check your internet connection and firewall settings\n');
        } else {
            console.error('Full error:', error);
        }
    }
}

testSMTP();
