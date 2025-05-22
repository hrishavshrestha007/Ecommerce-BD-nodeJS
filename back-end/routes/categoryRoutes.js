const express = require('express');
const router = express.Router();
const CategoryService = require('../services/categoryServices');
const db = require('../models');

const categoryService = new CategoryService(db);

router.get('/', async (req, res) => {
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

module.exports = router;