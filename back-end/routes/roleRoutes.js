const express = require('express');
const router = express.Router();
const RoleService = require('../services/roleServices');
const db = require('../models');
const ValidationUtils = require('../utils/inputValidation');

const roleService = new RoleService(db);

router.get('/', async (req, res) => {
    try {
        console.log('Attempting to fetch roles...');

        const result = await roleService.getAllRoles();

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
        const role = await roleService.getRoleById(id);

        if (!role) {
            return res.status(404).json({
                status: 'error',
                statuscode: 404,
                data: {
                    message: 'Role not found'
                }
            });
        }

        res.json({
            status: 'success',
            statuscode: 200,
            data: role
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

router.post('/', async (req, res) => {
    const { name } = req.body;

    try {
        if (!name || name.length < 1) {
            return res.status(400).json({
                status: 'error',
                statuscode: 400,
                data: { message: 'Role name is required.' }
            });
        }

        const result = await roleService.create(name);

        if (!result.success) {
            return res.status(500).json({
                status: 'error',
                statuscode: 500,
                data: { message: result.message }
            });
        }

        res.status(201).json({
            status: 'success',
            statuscode: 201,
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

router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { name } = req.body;

    try {
        if (!name || name.length < 1) {
            return res.status(400).json({
                status: 'error',
                statuscode: 400,
                data: { message: 'Role name is required.' }
            });
        }

        const result = await roleService.update(id, name);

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
            data: { message: 'Role updated successfully.' }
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
                data: { message: 'Invalid role ID. It must be numeric.' }
            });
        }
        const result = await roleService.delete(id);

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
            data: { message: 'Role deleted successfully.' }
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