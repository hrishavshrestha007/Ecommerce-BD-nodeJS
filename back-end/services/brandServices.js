class BrandService {
    constructor(db) {
        this.db = db;
        this.Brand = db.Brand;
    }

    async getAllBrands() {
        try {
            const brands = await this.db.Brand.findAll();
            return brands;
        } catch (error) {
            console.error('Error fetching brands:', error);
            throw new Error('Failed to fetch brands');
        }
    }


async getBrandById(id) {
        try {
            const brand = await this.Brand.findByPk(id);
            if (!brand) {
                return {
                    success: false,
                    message: 'Brand not found'
                };
            }
            return {
                success: true,
                data: brand
            };
        } catch (error) {
            console.error('Error fetching brand:', error);
            return {
                success: false,
                message: 'Database error'
            };
        }
    }

    async createBrand(brandData) {
        try {
            const brand = await this.Brand.create(brandData);
            return {
                success: true,
                data: brand
            };
        } catch (error) {
            console.error('Error creating brand:', error);
            return {
                success: false,
                message: 'Failed to create brand'
            };
        }
    }

    async update(id, newName) {
        try {
            const [affectedRows] = await this.Brand.update(
                { name: newName },
                { where: { id } }
            );

            if (affectedRows === 0) {
                return { success: false, message: 'Brand not found' };
            }

            return { success: true };
        } catch (error) {
            console.error('Error updating brand:', error);
            return {
                success: false,
                message: 'Failed to update brand'
            };
        }
    }

    async delete(id) {
        try {
            const affectedRows = await this.Brand.destroy({ where: { id } });
            if (affectedRows === 0) {
                return { success: false, message: 'Brand not found' };
            }
            return { success: true };
        } catch (error) {
            console.error('Error deleting brand:', error);
            return { success: false, message: 'Failed to delete brand' };
        }
    }

}
        

module.exports = BrandService;