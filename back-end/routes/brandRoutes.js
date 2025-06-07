const express = require('express'); // Importing express to create a router
const router = express.Router(); // Importing the necessary modules and services
const ValidationUtils = require('../utils/inputValidation'); // Importing the validation utility for input validation

const db = require('../models'); // Importing the database models
const BrandService = require('../services/brandServices'); // Importing the brand service for business logic
const brandService = new BrandService(db); // Initializing the brand service with the database models

// Brand routes for handling brand-related operations
router.get('/', async (req, res) => {
    try {
        // Fetch all brands using the brand service
        const result = await brandService.getAllBrands();
        
        // Check if the result is undefined
        if (!result) {
            throw new Error('Service returned undefined');
        }

        // Standardize response format
        res.json({
            status: 'success',
            statuscode: 200,
            data: result.data || result // Handle both formats
        });

        // Handle any errors that occur during the process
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

// Route to get a brand by ID
router.get('/:id', async (req, res) => {
    const brandId = req.params.id;
    if (!ValidationUtils.isNumeric(brandId)) { // Validate that the brand ID is numeric
        return res.status(400).json({ error: 'Invalid product ID. It must be numeric.' }); // Return error if ID is not numeric
    }

    // Fetch brand by ID using the brand service
    const result = await brandService.getBrandById(brandId);
    if (!result.success) { // Check if the result indicates failure
        return res.status(404).json({ // Return 404 if brand not found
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

// Route to create a new brand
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

    // Check if the brand name is already taken
    try {
        const newBrand = await brandService.createBrand({ name });
        res.status(201).json({
            status: 'success',
            statuscode: 201,
            data: newBrand
        });
    } catch (error) { // Handle any errors that occur during brand creation
        console.error('Error creating brand:', error);
        res.status(500).json({
            status: 'error',
            statuscode: 500,
            data: { error: error.message }
        });
    }
});

// Route to update an existing brand
router.put('/:id', async (req, res) => { // Route to update an existing brand
    const { id } = req.params;
    const { name } = req.body;

    try { // Validate that the brand ID is numeric
        if (!name || name.length < 1) {
            return res.status(400).json({
                status: 'error',
                statuscode: 400,
                data: { message: 'Brand name is required.' }
            });
        }
        // Validate that the brand ID is numeric
        const result = await brandService.update(id, name);

        if (!result.success) { // Check if the update was successful
            return res.status(500).json({
                status: 'error',
                statuscode: 500,
                data: { message: result.message }
            });
        }

        res.json({ // Return success response
            status: 'success',
            statuscode: 200,
            data: { message: 'Brand updated successfully.' }
        });
    } catch (error) { // Handle any errors that occur during the update process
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

// Route to delete a brand by ID
router.delete('/:id', async (req, res) => {
    const { id } = req.params;

    try { // Validate that the brand ID is numeric
        if (!ValidationUtils.isNumeric(id)) {
            return res.status(400).json({
                status: 'error',
                statuscode: 400,
                data: { message: 'Invalid brand ID. It must be numeric.' }
            });
        }
        const result = await brandService.delete(id);

        if (!result.success) { // Check if the deletion was successful
            return res.status(500).json({
                status: 'error',
                statuscode: 500,
                data: { message: result.message }
            });
        }

        res.json({ // Return success response
            status: 'success',
            statuscode: 200,
            data: { message: 'Brand deleted successfully.' }
        });
    } catch (error) { // Handle any errors that occur during the deletion process
        console.error('Route handler error:', error);
        res.status(500).json({
            status: 'error',
            statuscode: 500,
            data: { // Return error response
                message: 'Internal server error',
                ...(process.env.NODE_ENV === 'development' && {
                    error: error.message
                })
            }
        });
    }
});

module.exports = router;