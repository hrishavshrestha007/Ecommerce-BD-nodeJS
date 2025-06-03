const express = require('express');
const router = express.Router();
const ValidationUtils = require('../utils/inputValidation');

const db = require('../config/db');
const SearchService = require('../services/searchServices');
const searchService = new SearchService(db);

router.post('/', async (req, res) => {
    try {
        const { type, query } = req.query;

        if (!type || !query) {
            return res.status(400).json({ error: 'Missing type or query parameter' });
        }

        await searchService.search(type, query, res);
    } catch (error) {
        console.error('Search route error:', error);
        res.status(500).json({
            status: 'error',
            statuscode: 500,
            data: {
                message: 'Internal server error',
                ...(process.env.NODE_ENV === 'development' && { error: error.message })
            }
        });
    }
});

module.exports = router;