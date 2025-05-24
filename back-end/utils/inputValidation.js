const validator = require('validator');

class ValidationUtils {
    static isAlphanumeric(str) {
        return /^[a-zA-Z0-9]+$/.test(str);
    }

    static isValidEmail(email) {
        // Basic format check first for better error messages
        if (!email.includes('@')) return false;
        if (!email.includes('.')) return false;

        return validator.isEmail(email, {
            allow_utf8_local_part: false,
            require_tld: true,
            allow_ip_domain: false,
            domain_specific_validation: true
        });
    }

    static isNumeric(value) {
        // Check if the value is numeric
        return /^\d+$/.test(value);
    }

    static isPositiveNumber(value) {
        return !isNaN(value) && value > 0;
    }
}

module.exports = ValidationUtils;