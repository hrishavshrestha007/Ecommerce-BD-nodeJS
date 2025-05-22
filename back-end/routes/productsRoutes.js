const express = require('express');
const router = express.Router();
const db = require('../models');
const ProductService = require('../services/productServices');
const productService = new ProductService(db);

router.get('/', async (req, res, next) => {
    try {
        console.log('Attempting to fetch products...'); // Debug log
        const result = await productService.getAllProducts();
        console.log('Service response:', result); // Inspect raw response

        if (!result) {
            throw new Error('Service returned undefined');
        }

        // Standardize response format
        res.json({
            status: 'success',
            statuscode: 200,
            data: result.data || result // Handle both formats
        });

    } catch (error) {
        console.error('Product route error:', error);
        res.status(500).json({
            status: 'error',
            statuscode: 500,
            data: { 
                error: error.message,
                stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
            }
        });
    }
});

router.get('/:id', async (req, res) => {
    const productId = parseInt(req.params.id);
    
    // Simple validation
    if (!productId || productId <= 0) {
        return res.status(400).json({ 
            status: 'error',
            statuscode: 400,
            data: { result: 'Invalid product ID' }
        });
    }

    const result = await productService.getProductById(productId);
    
    if (!result.success) {
        return res.status(404).json({
            status: 'error',
            statuscode: 404,
            data: { result: result.message,
                product: []
             }
        });
    }

    // Return formatted success response
    res.json({
        status: 'success',
        statuscode: 200,
        data: result.data
    });
});

module.exports = router;