/**
 * Device Detector Utility
 * Extracts device, browser, and OS information from user agent string
 */

/**
 * Parse user agent string to extract device information
 * @param {string} userAgent - User agent string from request
 * @returns {object} Device information
 */
const parseUserAgent = (userAgent) => {
    if (!userAgent) {
        return {
            device_type: 'unknown',
            browser: 'unknown',
            os: 'unknown'
        };
    }

    const ua = userAgent.toLowerCase();

    // Detect device type
    let device_type = 'desktop';
    if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(userAgent)) {
        device_type = 'tablet';
    } else if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(userAgent)) {
        device_type = 'mobile';
    }

    // Detect browser
    let browser = 'unknown';
    if (ua.includes('edg/') || ua.includes('edge/')) {
        browser = 'Edge';
    } else if (ua.includes('chrome') && !ua.includes('edg')) {
        browser = 'Chrome';
    } else if (ua.includes('safari') && !ua.includes('chrome')) {
        browser = 'Safari';
    } else if (ua.includes('firefox')) {
        browser = 'Firefox';
    } else if (ua.includes('msie') || ua.includes('trident/')) {
        browser = 'Internet Explorer';
    } else if (ua.includes('opera') || ua.includes('opr/')) {
        browser = 'Opera';
    }

    // Detect OS
    let os = 'unknown';
    if (ua.includes('win')) {
        os = 'Windows';
    } else if (ua.includes('mac')) {
        os = 'macOS';
    } else if (ua.includes('linux')) {
        os = 'Linux';
    } else if (ua.includes('android')) {
        os = 'Android';
    } else if (ua.includes('iphone') || ua.includes('ipad')) {
        os = 'iOS';
    }

    return {
        device_type,
        browser,
        os
    };
};

/**
 * Extract client IP address from request
 * Handles proxies and load balancers
 * @param {object} req - Express request object
 * @returns {string} IP address
 */
const getClientIP = (req) => {
    // Check various headers for the real IP
    const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() ||
        req.headers['x-real-ip'] ||
        req.connection?.remoteAddress ||
        req.socket?.remoteAddress ||
        req.connection?.socket?.remoteAddress ||
        'unknown';

    // Remove IPv6 prefix if present
    return ip.replace(/^::ffff:/, '');
};

module.exports = {
    parseUserAgent,
    getClientIP
};
