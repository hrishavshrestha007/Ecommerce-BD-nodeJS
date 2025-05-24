const express = require('express');
const router = express.Router();
const ValidationUtils = require('../utils/inputValidation');

const db = require('../models');
const BrandService = require('../services/brandServices');
const brandService = new BrandService(db);

router.get('/', async (req, res) => {
    try {
        console.log('Attempting to fetch brands...'); // Debug log
        const result = await brandService.getAllBrands();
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
        console.error('brand route error:', error);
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
    const brandId = req.params.id;
    if (!ValidationUtils.isNumeric(brandId)) {
        return res.status(400).json({ error: 'Invalid product ID. It must be numeric.' });
    }

    const result = await brandService.getBrandById(brandId);
    if (!result.success) {
        return res.status(404).json({
            status: 'error',
            statuscode: 404,
            data: {
                result: result.message,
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

router.post('/', async (req, res) => {
    const { name } = req.body;

    // Validate input
    if (!name || typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({
            status: 'error',
            statuscode: 400,
            data: { error: 'Brand name is required and must be a non-empty string.' }
        });
    }

    try {
        const newBrand = await brandService.createBrand({ name });
        res.status(200).json({
            status: 'success',
            statuscode: 201,
            data: newBrand
        });
    } catch (error) {
        console.error('Error creating brand:', error);
        res.status(500).json({
            status: 'error',
            statuscode: 500,
            data: { error: error.message }
        });
    }
});

router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { name } = req.body;

    try {
        if (!name || name.length < 1) {
            return res.status(400).json({
                status: 'error',
                statuscode: 400,
                data: { message: 'Brand name is required.' }
            });
        }

        const result = await brandService.update(id, name);

        if (!result.success) {
            return res.status(500).json({
                status: 'error',
                statuscode: 500,
                data: { message: result.message }
            });
        }

        res.json({
            status: 'success',
            statuscode: 200,
            data: { message: 'Brand updated successfully.' }
        });
    } catch (error) {
        console.error('Route handler error:', error);
        res.status(500).json({
            status: 'error',
            statuscode: 500,
            data: {
                message: 'Internal server error',
                ...(process.env.NODE_ENV === 'development' && {
                    error: error.message
                })
            }
        });
    }
});

router.delete('/:id', async (req, res) => {
    const { id } = req.params;

    try {
        if (!ValidationUtils.isNumeric(id)) {
            return res.status(400).json({
                status: 'error',
                statuscode: 400,
                data: { message: 'Invalid brand ID. It must be numeric.' }
            });
        }
        const result = await brandService.delete(id);

        if (!result.success) {
            return res.status(500).json({
                status: 'error',
                statuscode: 500,
                data: { message: result.message }
            });
        }

        res.json({
            status: 'success',
            statuscode: 200,
            data: { message: 'Brand deleted successfully.' }
        });
    } catch (error) {
        console.error('Route handler error:', error);
        res.status(500).json({
            status: 'error',
            statuscode: 500,
            data: {
                message: 'Internal server error',
                ...(process.env.NODE_ENV === 'development' && {
                    error: error.message
                })
            }
        });
    }
});



module.exports = router;