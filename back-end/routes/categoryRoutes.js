const express = require('express'); // Importing express to create a router
const router = express.Router(); // Importing the necessary modules and services
const CategoryService = require('../services/categoryServices'); // Importing the category service for business logic
const db = require('../models'); // Importing the database models
const ValidationUtils = require('../utils/inputValidation'); // Importing the validation utility for input validation

const categoryService = new CategoryService(db); // Initializing the category service with the database models

/**
 * @swagger
 * /categories:
 *   get:
 *     summary: Fetch all categories
 *     description: Retrieve a list of all available categories.
 *     responses:
 *       200:
 *         description: Successfully fetched all categories.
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
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       name:
 *                         type: string
 *                         example: Electronics
 *                       description:
 *                         type: string
 *                         example: Category for electronic products
 *       500:
 *         description: Internal server error while fetching categories.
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
// Category routes for handling category-related operations
router.get('/', async (req, res) => { // Fetch all categories
    try {
        console.log('Attempting to fetch categories...');

        const result = await categoryService.getAllCategory();

        if (!result.success) {
            return res.status(500).json({
                status: 'error',
                statuscode: 500,
                data: {
                    message: result.message,
                    ...(process.env.NODE_ENV === 'development' && {
                        error: result.error?.message
                    })
                }
            });
        }

        res.json({
            status: 'success',
            statuscode: 200,
            data: result.data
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

/**
 * @swagger
 * /categories/{id}:
 *   get:
 *     summary: Get a category by ID
 *     description: Retrieve a specific category by its unique ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the category to retrieve.
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Successfully retrieved the category.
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
 *                       example: Electronics
 *                     description:
 *                       type: string
 *                       example: Category for electronic products
 *       404:
 *         description: Category not found.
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
 *                     message:
 *                       type: string
 *                       example: Category not found
 *       500:
 *         description: Internal server error while retrieving the category.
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
// Route to get a category by ID
router.get('/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const category = await categoryService.getCategoryById(id);

        if (!category) {
            return res.status(404).json({
                status: 'error',
                statuscode: 404,
                data: {
                    message: 'Category not found'
                }
            });
        }

        res.json({
            status: 'success',
            statuscode: 200,
            data: category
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

/**
 * @swagger
 * /categories:
 *   post:
 *     summary: Create a new category
 *     description: Add a new category to the database.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: The name of the category.
 *                 example: Electronics
 *     responses:
 *       200:
 *         description: Successfully created a new category.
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
 *                       example: Electronics
 *       400:
 *         description: Bad request due to missing or invalid category name.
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
 *                       example: Category name is required.
 *       500:
 *         description: Internal server error while creating the category.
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
// Route to create a new category
router.post('/', async (req, res) => {
    const { name } = req.body;

    try {
        if (!name || name.length < 1) {
            return res.status(400).json({
                status: 'error',
                statuscode: 400,
                data: { message: 'Category name is required.' }
            });
        }

        const result = await categoryService.create(name);

        if (!result.success) {
            return res.status(500).json({
                status: 'error',
                statuscode: 500,
                data: { message: result.message }
            });
        }

        res.status(200).json({
            status: 'success',
            statuscode: 200,
            data: result.data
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

/**
 * @swagger
 * /categories/{id}:
 *   put:
 *     summary: Update an existing category
 *     description: Modify the name of an existing category by its unique ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the category to update.
 *         schema:
 *           type: integer
 *           example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: The new name of the category.
 *                 example: Updated Electronics
 *     responses:
 *       200:
 *         description: Successfully updated the category.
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
 *                       example: Category updated successfully.
 *       400:
 *         description: Bad request due to missing or invalid category name.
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
 *                       example: Category name is required.
 *       500:
 *         description: Internal server error while updating the category.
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
// Route to update an existing category
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { name } = req.body;

    try {
        if (!name || name.length < 1) {
            return res.status(400).json({
                status: 'error',
                statuscode: 400,
                data: { message: 'Category name is required.' }
            });
        }

        const result = await categoryService.update(id, name);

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
            data: { message: 'Category updated successfully.' }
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


/**
 * @swagger
 * /categories/{id}:
 *   delete:
 *     summary: Delete a category
 *     description: Remove a category from the database by its unique ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the category to delete.
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Successfully deleted the category.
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
 *                       example: Category deleted successfully.
 *       400:
 *         description: Bad request due to invalid category ID.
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
 *                       example: Invalid category ID. It must be numeric.
 *       500:
 *         description: Internal server error while deleting the category.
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
router.delete('/:id', async (req, res) => {
    const { id } = req.params;

    try {
        if (!ValidationUtils.isNumeric(id)) {
            return res.status(400).json({
                status: 'error',
                statuscode: 400,
                data: { message: 'Invalid category ID. It must be numeric.' }
            });
        }
        const result = await categoryService.delete(id);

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
            data: { message: 'Category deleted successfully.' }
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