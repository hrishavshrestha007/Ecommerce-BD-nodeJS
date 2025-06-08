// This file defines the search routes for the application.
const express = require('express');
const router = express.Router();
const SearchService = require('../services/searchServices');
const searchService = new SearchService(require('../config/db'));

/**
 * @swagger
 * /search:
 *   get:
 *     summary: Search for products
 *     description: Search for products based on query, category, or brand. At least one parameter must be provided.
 *     parameters:
 *       - in: query
 *         name: query
 *         schema:
 *           type: string
 *         description: The search query string.
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: The category to filter products by.
 *       - in: query
 *         name: brand
 *         schema:
 *           type: string
 *         description: The brand to filter products by.
 *     responses:
 *       200:
 *         description: Successfully retrieved search results.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     count:
 *                       type: integer
 *                       example: 10
 *                     items:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             example: "12345"
 *                           name:
 *                             type: string
 *                             example: "Product Name"
 *                           imgurl:
 *                             type: string
 *                             example: "https://example.com/image.jpg"
 *                           isdeleted:
 *                             type: integer
 *                             example: 0
 *       400:
 *         description: Bad request due to missing search parameters.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: error
 *                 message:
 *                   type: string
 *                   example: Please provide at least one search parameter (query, category, or brand)
 *       500:
 *         description: Internal server error during search.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: error
 *                 message:
 *                   type: string
 *                   example: An error occurred during search
 *                 details:
 *                   type: string
 *                   example: Detailed error message (only in development mode)
 */
// Search endpoint to handle product searches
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