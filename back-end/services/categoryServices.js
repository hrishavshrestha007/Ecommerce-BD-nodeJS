class CategoryService {
    constructor(db) {
        this.Category = db.Category;
    }

    // Get all categories
    async getAllCategory() {
        try {
          const categories = await this.Category.findAll({
            // Remove the isDeleted filter completely
            attributes: ['id', 'name', 'createdAt'],
            order: [['createdAt', 'DESC']]
          });
      
          return {
            success: true,
            data: categories
          };
        } catch (error) {
          console.error('CategoryService Error:', error);
          return {
            success: false,
            message: 'Failed to fetch categories'
          };
        }
      }

    // Get category by ID
    async getCategoryById(id) {
        try {
            const category = await this.Category.findOne({
                where: { id },
                attributes: ['id', 'name', 'createdAt']
            });

            if (!category) {
                return null;
            }

            return {
                success: true,
                data: category
            };
        } catch (error) {
            console.error('Get category by ID error:', error);
            return { success: false, message: 'Category not found' };
        }
    }

    // Create new category (Admin only)
    async create(name) {
        try {
            const category = await this.Category.create({ name });
            return {
                success: true,
                data: category
            };
        } catch (error) {
            console.error('Create category error:', error);
            return { success: false, message: 'Category creation failed' };
        }
    }

    // Update category (Admin only)
    async update(id, newName) {
        try {
            const [affectedRows] = await this.Category.update(
                { name: newName },
                { where: { id } }
            );
            
            if (affectedRows === 0) {
                return { success: false, message: 'Category not found' };
            }
            
            return { success: true };
        } catch (error) {
            console.error('Update category error:', error);
            return { success: false, message: 'Update failed' };
        }
    }

    // Soft delete category (Admin only)
    async delete(id) {
        try {
            const [affectedRows] = await this.Category.update(
                { isDeleted: true },
                { where: { id } }
            );
            
            if (affectedRows === 0) {
                return { success: false, message: 'Category not found' };
            }
            
            return { success: true };
        } catch (error) {
            console.error('Delete category error:', error);
            return { success: false, message: 'Deletion failed' };
        }
    }
}

module.exports = CategoryService;