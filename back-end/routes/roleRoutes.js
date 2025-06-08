const express = require('express');
const router = express.Router();
const RoleService = require('../services/roleServices');
const db = require('../models');
const ValidationUtils = require('../utils/inputValidation');

const roleService = new RoleService(db);

/**
 * @swagger
 * /roles:
 *   get:
 *     summary: Fetch all roles
 *     description: Retrieves a list of all roles available in the system.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully fetched all roles.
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
 *                         example: Admin
 *       500:
 *         description: Internal server error while fetching roles.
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
 *                       example: Detailed error message (only in development mode)
 */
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

/**
 * @swagger
 * /roles/{id}:
 *   get:
 *     summary: Fetch a role by ID
 *     description: Retrieves the details of a specific role by its ID.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The ID of the role to retrieve
 *     responses:
 *       200:
 *         description: Successfully fetched the role.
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
 *                       example: Admin
 *       404:
 *         description: Role not found.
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
 *                       example: Role not found
 *       500:
 *         description: Internal server error while fetching the role.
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
 *                       example: Detailed error message (only in development mode)
 */
// Fetch a role by ID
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

/**
 * @swagger
 * /roles:
 *   post:
 *     summary: Create a new role
 *     description: Adds a new role to the system.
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
 *                 example: Admin
 *             required:
 *               - name
 *     responses:
 *       200:
 *         description: Successfully created the role.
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
 *                       example: Admin
 *       400:
 *         description: Bad request due to missing or invalid role name.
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
 *                       example: Role name is required.
 *       500:
 *         description: Internal server error while creating the role.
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
 *                       example: Detailed error message (only in development mode)
 */
// post a new role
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
 * /roles/{id}:
 *   put:
 *     summary: Update an existing role
 *     description: Updates the name of an existing role by its ID.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the role to update.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Manager
 *             required:
 *               - name
 *     responses:
 *       200:
 *         description: Successfully updated the role.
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
 *                       example: Role updated successfully.
 *       400:
 *         description: Bad request due to missing or invalid role name.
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
 *                       example: Role name is required.
 *       500:
 *         description: Internal server error while updating the role.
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
 *                       example: Detailed error message (only in development mode)
 */
// Update an existing role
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

/**
 * @swagger
 * /roles/{id}:
 *   delete:
 *     summary: Delete a role
 *     description: Deletes a role by its ID.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the role to delete. It must be numeric.
 *     responses:
 *       200:
 *         description: Successfully deleted the role.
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
 *                       example: Role deleted successfully.
 *       400:
 *         description: Bad request due to invalid role ID.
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
 *                       example: Invalid role ID. It must be numeric.
 *       500:
 *         description: Internal server error while deleting the role.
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
 *                       example: Detailed error message (only in development mode)
 */
// Delete a role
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