class RoleService {
    constructor(db) {
        this.Role = db.Role;
    }

    // Get all roles
    async getAllRoles() {
        try {
            const roles = await this.Role.findAll({
                attributes: ['id', 'name'] // Removed 'createdAt' if it doesn't exist
            });
    
            return {
                success: true,
                data: roles
            };
        } catch (error) {
            console.error('Get all roles error:', error.message);
            console.error('Stack Trace:', error.stack);
            return {
                success: false,
                message: 'Failed to fetch roles',
                error: error.message // Include error details for debugging
            };
        }
    }

    // Get role by ID
    async getRoleById(id) {
        try {
            const role = await this.Role.findOne({
                where: { id },
                attributes: ['id', 'name'] // Removed 'createdAt' if it doesn't exist
            });
    
            if (!role) {
                return null;
            }
    
            return {
                success: true,
                data: role
            };
        } catch (error) {
            console.error('Get role by ID error:', error.message);
            console.error('Stack Trace:', error.stack);
            return {
                success: false,
                message: 'Role not found',
                error: error.message // Include error details for debugging
            };
        }
    }

    // Create new role (Admin only)
    async create(name) {
        try {
            const role = await this.Role.create({ name });
            return {
                success: true,
                data: role
            };
        } catch (error) {
            console.error('Create role error:', error);
            return { success: false, message: 'Role creation failed' };
        }
    }

    // Update role (Admin only)
    async update(id, newName) {
        try {
            const [affectedRows] = await this.Role.update(
                { name: newName },
                { where: { id } }
            );

            if (affectedRows === 0) {
                return { success: false, message: 'Role not found' };
            }

            return { success: true };
        } catch (error) {
            console.error('Update role error:', error);
            return { success: false, message: 'Update failed' };
        }
    }

    // Delete role (Admin only)
    async delete(id) {
        try {
            const affectedRows = await this.Role.destroy({
                where: { id }
            });

            if (affectedRows === 0) {
                return { success: false, message: 'Role not found' };
            }

            return { success: true };
        } catch (error) {
            console.error('Delete role error:', error);
            return { success: false, message: 'Deletion failed' };
        }
    }
}

module.exports = RoleService;