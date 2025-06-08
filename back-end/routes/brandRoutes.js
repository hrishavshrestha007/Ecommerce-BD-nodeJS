const express = require('express'); // Importing express to create a router
const router = express.Router(); // Importing the necessary modules and services
const ValidationUtils = require('../utils/inputValidation'); // Importing the validation utility for input validation

const db = require('../models'); // Importing the database models
const BrandService = require('../services/brandServices'); // Importing the brand service for business logic
const brandService = new BrandService(db); // Initializing the brand service with the database models

/**
 * @swagger
 * /brands:
 *   get:
 *     summary: Get all brands
 *     description: Retrieve a list of all brands.
 *     responses:
 *       200:
 *         description: A list of brands.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     example: 1
 *                   name:
 *                     type: string
 *                     example: Nike
 */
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

/**
 * @swagger
 * /brands/{id}:
 *   get:
 *     summary: Get a brand by ID
 *     description: Retrieve a specific brand by its ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Numeric ID of the brand to retrieve.
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Successfully retrieved the brand.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 statuscode:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     name:
 *                       type: string
 *                       example: Nike
 *       400:
 *         description: Invalid brand ID (not numeric).
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Invalid product ID. It must be numeric.
 *       404:
 *         description: Brand not found.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: error
 *                 statuscode:
 *                   type: integer
 *                   example: 404
 *                 data:
 *                   type: object
 *                   properties:
 *                     result:
 *                       type: string
 *                       example: Brand not found.
 *                     product:
 *                       type: array
 *                       items:
 *                         type: object
 */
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
        res.status(200).json({
            status: 'success',
            statuscode: 200,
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

/**
 * @swagger
 * /brands/{id}:
 *   put:
 *     summary: Update an existing brand
 *     description: Update the name of an existing brand by its ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Numeric ID of the brand to update.
 *         schema:
 *           type: integer
 *           example: 1
 *       - in: body
 *         name: body
 *         required: true
 *         description: The new name for the brand.
 *         schema:
 *           type: object
 *           properties:
 *             name:
 *               type: string
 *               example: Adidas
 *     responses:
 *       200:
 *         description: Successfully updated the brand.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 statuscode:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: Brand updated successfully.
 *       400:
 *         description: Invalid input (e.g., missing or empty brand name).
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: error
 *                 statuscode:
 *                   type: integer
 *                   example: 400
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: Brand name is required.
 *       500:
 *         description: Internal server error or update failure.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: error
 *                 statuscode:
 *                   type: integer
 *                   example: 500
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: Internal server error
 *                     error:
 *                       type: string
 *                       example: Detailed error message (only in development mode).
 */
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

/**
 * @swagger
 * /brands/{id}:
 *   delete:
 *     summary: Delete a brand by ID
 *     description: Remove a brand from the database by its ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Numeric ID of the brand to delete.
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Successfully deleted the brand.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 statuscode:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: Brand deleted successfully.
 *       400:
 *         description: Invalid brand ID (not numeric).
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: error
 *                 statuscode:
 *                   type: integer
 *                   example: 400
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: Invalid brand ID. It must be numeric.
 *       500:
 *         description: Internal server error or deletion failure.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: error
 *                 statuscode:
 *                   type: integer
 *                   example: 500
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: Internal server error
 *                     error:
 *                       type: string
 *                       example: Detailed error message (only in development mode).
 */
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