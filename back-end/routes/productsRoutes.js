const express = require('express');
const router = express.Router();
const db = require('../models');
const { isAuth, isAdmin } = require('../middleware/auth.js');
const ProductService = require('../services/productServices');
const productService = new ProductService(db);

const ValidationUtils = require('../utils/inputValidation');


/**
 * @swagger
 * /products:
 *   get:
 *     summary: Retrieve a list of products
 *     description: Fetches all products or filters them by name if a query parameter is provided.
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         required: false
 *         description: Filter products by name.
 *         example: Laptop
 *     responses:
 *       200:
 *         description: Successfully retrieved the list of products.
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
 *                         example: Laptop
 *                       price:
 *                         type: number
 *                         example: 999.99
 *                       description:
 *                         type: string
 *                         example: A high-performance laptop.
 *       500:
 *         description: Internal server error while retrieving products.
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
 *                     error:
 *                       type: string
 *                       example: Internal Server Error
 *                     stack:
 *                       type: string
 *                       example: Error stack trace (only in development mode)
 */
// GET /products
router.get('/', async (req, res) => {
    const { name } = req.query;

    console.log('Query parameters:', req.query); // Log query parameters

    try {
        const filter = name ? { name: name } : {};
        console.log('Filter applied:', filter); // Log filter

        const products = await productService.getAllProducts(filter);
        console.log('Products retrieved:', products); // Log retrieved products

        res.status(200).json({
            status: 'success',
            statuscode: 200,
            data: products
        });
    } catch (error) {
        console.error('Error in GET /products:', error); // Log error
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
 * /products/{id}:
 *   get:
 *     summary: Retrieve a product by its ID
 *     description: Fetches a single product by its unique numeric ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The unique numeric ID of the product to retrieve.
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Successfully retrieved the product.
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
 *                       example: Laptop
 *                     price:
 *                       type: number
 *                       example: 999.99
 *                     description:
 *                       type: string
 *                       example: A high-performance laptop.
 *       400:
 *         description: Invalid product ID provided.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Invalid product ID. It must be numeric.
 *       404:
 *         description: Product not found.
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
 *                       example: Product not found
 *                     product:
 *                       type: array
 *                       items: {}
 *       500:
 *         description: Internal server error while retrieving the product.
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
 *                     error:
 *                       type: string
 *                       example: Internal Server Error
 */
router.get('/:id', async (req, res) => {
    const productId = req.params.id;
    if (!ValidationUtils.isNumeric(productId)) {
        return res.status(400).json({ error: 'Invalid product ID. It must be numeric.' });
    }

    const result = await productService.getProductById(productId);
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

/**
 * @swagger
 * /products:
 *   post:
 *     summary: Create a new product
 *     description: Adds a new product to the database. Only accessible by admin users.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Laptop
 *               description:
 *                 type: string
 *                 example: A high-performance laptop.
 *               unitPrice:
 *                 type: number
 *                 example: 999.99
 *               categoryId:
 *                 type: integer
 *                 example: 2
 *               brandId:
 *                 type: integer
 *                 example: 1
 *               quantity:
 *                 type: integer
 *                 example: 50
 *               imgUrl:
 *                 type: string
 *                 example: https://example.com/laptop.jpg
 *     responses:
 *       200:
 *         description: Successfully created the product.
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
 *                       example: Laptop
 *                     description:
 *                       type: string
 *                       example: A high-performance laptop.
 *                     unitPrice:
 *                       type: number
 *                       example: 999.99
 *                     categoryId:
 *                       type: integer
 *                       example: 2
 *                     brandId:
 *                       type: integer
 *                       example: 1
 *                     quantity:
 *                       type: integer
 *                       example: 50
 *                     imgUrl:
 *                       type: string
 *                       example: https://example.com/laptop.jpg
 *       400:
 *         description: Validation error for missing or invalid fields.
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
 *                     error:
 *                       type: string
 *                       example: All fields are required.
 *       500:
 *         description: Internal server error while creating the product.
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
 *                     error:
 *                       type: string
 *                       example: Internal Server Error
 */
router.post('/', isAdmin, async (req, res) => {
    console.log('Received POST /products request');
    console.log('Request body:', req.body);
    const productData = req.body;

    // Validate required fields
    if (!productData.name ||
        !productData.description ||
        !productData.unitPrice ||
        !productData.categoryId ||
        !productData.brandId ||
        !productData.quantity ||
        !productData.imgUrl) {
        return res.status(400).json({
            status: 'error',
            statuscode: 400,
            data: { error: 'All fields are required.' }
        });
    }

    // Validate price
    if (!ValidationUtils.isPositiveNumber(productData.unitPrice)) {
        return res.status(400).json({
            status: 'error',
            statuscode: 400,
            data: { error: 'Price must be a positive number.' }
        });
    }

    try {
        const result = await productService.createProduct(productData);
        res.status(200).json({
            status: 'success',
            statuscode: 200,
            data: result
        });
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({
            status: 'error',
            statuscode: 500,
            data: { error: error.message }
        });
    }
});

/**
 * @swagger
 * /products/{id}:
 *   put:
 *     summary: Update an existing product
 *     description: Updates the details of an existing product. Only accessible by admin users.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The ID of the product to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Updated Laptop
 *               description:
 *                 type: string
 *                 example: An updated high-performance laptop.
 *               unitPrice:
 *                 type: number
 *                 example: 1099.99
 *               categoryId:
 *                 type: integer
 *                 example: 2
 *               brandId:
 *                 type: integer
 *                 example: 1
 *               quantity:
 *                 type: integer
 *                 example: 30
 *               imgUrl:
 *                 type: string
 *                 example: https://example.com/updated-laptop.jpg
 *     responses:
 *       200:
 *         description: Successfully updated the product.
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
 *                       example: Updated Laptop
 *                     description:
 *                       type: string
 *                       example: An updated high-performance laptop.
 *                     unitPrice:
 *                       type: number
 *                       example: 1099.99
 *                     categoryId:
 *                       type: integer
 *                       example: 2
 *                     brandId:
 *                       type: integer
 *                       example: 1
 *                     quantity:
 *                       type: integer
 *                       example: 30
 *                     imgUrl:
 *                       type: string
 *                       example: https://example.com/updated-laptop.jpg
 *       400:
 *         description: Validation error for missing or invalid fields.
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
 *                     error:
 *                       type: string
 *                       example: All fields are required.
 *       500:
 *         description: Internal server error while updating the product.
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
 *                     error:
 *                       type: string
 *                       example: Internal Server Error
 */
router.put('/:id', isAdmin, async (req, res) => {
    console.log('Received PUT request to update product');
    const productId = req.params.id;
    if (!ValidationUtils.isNumeric(productId)) {
        return res.status(400).json({ error: 'Invalid product ID. It must be numeric.' });
    }

    const productData = req.body;
    console.log('Product data received for update:', productData);

    // Validate required fields
    if (!productData.name ||
        !productData.description ||
        !productData.unitPrice ||
        !productData.categoryId ||
        !productData.brandId ||
        !productData.quantity ||
        !productData.imgUrl) {
        return res.status(400).json({
            status: 'error',
            statuscode: 400,
            data: { error: 'All fields are required.' }
        });
    }


    // Validate price
    if (!ValidationUtils.isPositiveNumber(productData.unitPrice)) {
        return res.status(400).json({
            status: 'error',
            statuscode: 400,
            data: { error: 'Price must be a positive number.' }
        });
    }

    try {
        console.log('Updating product with ID:', productId);
    console.log('Product data:', productData);
        const result = await productService.updateProduct(productId, productData);
        res.json({
            status: 'success',
            statuscode: 200,
            data: result
        });
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({
            status: 'error',
            statuscode: 500,
            data: { error: error.message }
        });
    }
});

/**
 * @swagger
 * /products/{id}:
 *   delete:
 *     summary: Soft delete a product
 *     description: Marks a product as deleted without permanently removing it from the database. Only accessible by admin users.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The ID of the product to delete
 *     responses:
 *       200:
 *         description: Successfully deleted the product.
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
 *                       example: Product deleted successfully
 *       400:
 *         description: Invalid product ID provided.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Invalid product ID. It must be numeric.
 *       404:
 *         description: Product not found or could not be deleted.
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
 *                     error:
 *                       type: string
 *                       example: Product not found
 *       500:
 *         description: Internal server error while deleting the product.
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
 *                     error:
 *                       type: string
 *                       example: Internal Server Error
 */
router.delete('/:id', isAdmin, async (req, res) => {
    const productId = req.params.id;
    if (!ValidationUtils.isNumeric(productId)) {
        return res.status(400).json({ error: 'Invalid product ID. It must be numeric.' });
    }

    try {
        const result = await productService.softDeleteProduct(productId);
        if (!result.success) {
            return res.status(404).json({
                status: 'error',
                statuscode: 404,
                data: { error: result.message }
            });
        }

        return res.json({
            status: 'success',
            statuscode: 200,
            data: { message: 'Product deleted successfully' }
        });
    } catch (error) {
        console.error('Error deleting product:', error);
        return res.status(500).json({
            status: 'error',
            statuscode: 500,
            data: { error: error.message }
        });
    }
});

module.exports = router;