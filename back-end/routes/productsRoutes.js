const express = require('express');
const router = express.Router();
const db = require('../models');
const { isAuth, isAdmin } = require('../middleware/auth.js');
const ProductService = require('../services/productServices');
const productService = new ProductService(db);

const ValidationUtils = require('../utils/inputValidation');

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
        res.status(201).json({
            status: 'success',
            statuscode: 201,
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