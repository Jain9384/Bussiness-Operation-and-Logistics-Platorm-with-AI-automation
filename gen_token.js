const jwt = require('jsonwebtoken');

const payload = {
    id: 1,
    uid: 1,
    email: 'admin@logistics.com',
    role: 'admin'
};

const secret = 'your-jwt-secret-key';
const token = jwt.sign(payload, secret);

console.log(token);
