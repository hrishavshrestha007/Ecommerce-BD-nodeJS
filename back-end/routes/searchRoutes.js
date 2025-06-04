const express = require('express');
const router = express.Router();
const ValidationUtils = require('../utils/inputValidation');

const db = require('../config/db');
const SearchService = require('../services/searchServices');
const searchService = new SearchService(db);

router.get('/', async (req, res) => {
    try {
        const { query } = req.query;

        if (!query) {
            return res.status(400).json({ error: 'Missing query parameter' });
        }

        await searchService.search(query, res);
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