/*const express = require('express');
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

// Example route for searching by category
router.get('/category', async (req, res) => {
    try {
        const { category } = req.query;

        if (!category) {
            return res.status(400).json({ error: 'Missing category parameter' });
        }

        const products = await searchService.searchByCategory(category);

        if (!products || products.length === 0) {
            return res.status(404).json({ error: 'No products found for the specified category' });
        }

        res.status(200).json({ status: 'success', data: products });
    } catch (error) {
        console.error('Search by category error:', error);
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

router.get('/brand', async (req, res) => {
    try {
        const { brand } = req.query;

        if (!brand) {
            return res.status(400).json({ error: 'Missing brand parameter' });
        }

        const products = await searchService.searchByBrands(brand);

        if (!products || products.length === 0) {
            return res.status(404).json({ error: 'No products found for the specified brand' });
        }

        res.status(200).json({ status: 'success', data: products });
    } catch (error) {
        console.error('Search by brand error:', error);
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

module.exports = router;*/

const express = require('express');
const router = express.Router();
const SearchService = require('../services/searchServices');
const searchService = new SearchService(require('../config/db'));

router.get('/', async (req, res) => {
    try {
        const { query, category, brand } = req.query;
        
        if (!query && !category && !brand) {
            return res.status(400).json({
                status: 'error',
                message: 'Please provide at least one search parameter (query, category, or brand)'
            });
        }

        const { count, items } = await searchService.searchProducts({
            query,
            category,
            brand
        });

        res.json({
            status: 'success',
            data: {
                count,
                items: items.map(item => ({
                    ...item,
                    // Ensure consistent field names
                    imgurl: item.imgurl || null,
                    isdeleted: item.isdeleted || 0,
                    // Add any other transformations if needed
                }))
            }
        });

    } catch (error) {
        console.error('Search endpoint error:', {
            error: error.message,
            stack: error.stack,
            query: req.query
        });
        
        res.status(500).json({
            status: 'error',
            message: 'An error occurred during search',
            ...(process.env.NODE_ENV === 'development' && { 
                details: error.message 
            })
        });
    }
});

module.exports = router;