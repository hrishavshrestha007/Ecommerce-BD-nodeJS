class ProductService {
    constructor(db) {
        this.db = db;
        this.Product = db.Product;
        this.Category = db.Category;
        this.Brand = db.Brand;
    }

    async getAllProducts() {
        try {
            const products = await this.Product.findAll({
                include: ['Category', 'Brand']
            });

            const formattedProducts = products.map(product => ({
                name: product.name,
                id: product.id,
                description: product.description,
                unitprice: parseFloat(product.unitPrice),
                date_added: product.createdAt,
                imgurl: product.imgUrl,
                quantity: product.quantity,
                isdeleted: product.isDeleted ? 1 : 0,
                createdAt: product.createdAt,
                brandId: product.brandId,
                categoryId: product.categoryId,
                brand: product.Brand?.name || null,
                category: product.Category?.name || null
            }));

            return {
                success: true,
                data: formattedProducts,
                message: 'Products retrieved successfully'
            };
        } catch (error) {
            console.error('ProductService error:', error);
            return {
                success: false,
                message: error.message
            };
        }
    }


    async getProductById(id) {
        try {
            const product = await this.Product.findOne({
                where: { id, isDeleted: false },
                include: [
                    {
                        model: this.db.Brand,  // Make sure to reference through db
                        as: 'Brand',           // Match your association alias
                        attributes: ['name']
                    },
                    {
                        model: this.db.Category,
                        as: 'Category',
                        attributes: ['name']
                    }
                ]
            });

            if (!product) {
                return {
                    success: false,
                    message: 'Product not found'
                };
            }

            // Convert to plain object and format response
            const productData = product.get({ plain: true });

            return {
                success: true,
                data: {
                    result: "Product found",
                    products: {
                        id: productData.id,
                        name: productData.name,
                        description: productData.description,
                        unitprice: productData.unitprice,
                        date_added: productData.createdAt,
                        imgurl: productData.imgurl,
                        quantity: productData.quantity,
                        isdeleted: 0,
                        createdAt: productData.createdAt,
                        brandId: productData.brandId,
                        categoryId: productData.categoryId,
                        brand: productData.Brand.name,
                        category: productData.Category.name
                    }
                }
            };
        } catch (error) {
            console.error('Error fetching product:', error);
            return {
                success: false,
                message: 'Database error'
            };
        }
    }

    async createProduct(productData) {
        try {
            // Validate or transform brandId
            if (typeof productData.brandId === 'string') {
                const brand = await this.Brand.findOne({ where: { name: productData.brandId } });
                if (!brand) {
                    throw new Error(`Brand not found: ${productData.brandId}`);
                }
                productData.brandId = brand.id; // Map brand name to its ID
            }
    
            // Validate or transform categoryId
            if (typeof productData.categoryId === 'string') {
                const category = await this.Category.findOne({ where: { name: productData.categoryId } });
                if (!category) {
                    throw new Error(`Category not found: ${productData.categoryId}`);
                }
                productData.categoryId = category.id; // Map category name to its ID
            }
    
            return await this.Product.create(productData);
        } catch (error) {
            throw new Error('Error creating product: ' + error.message);
        }
    }

    async updateProduct(id, productData) {
        try {
            const product = await this.Product.findByPk(id);
            if (!product) {
                throw new Error('Product not found');
            }
            productData.id = id; // Ensure the ID is set correctly

            const [affectedRows] = await this.Product.update(
                productData,
                { where: { id } }
            );

            if (affectedRows === 0) {
                return { success: false, message: 'product not found' };
            }

            const updatedData = await this.Product.findByPk(id, {
                include: [
                    { model: this.Brand, attributes: ['name'] },
                    { model: this.Category, attributes: ['name'] }
                ]
            });
            return {
                success: true,
                data: {
                    result: "Product updated successfully",
                    products: {
                        id: updatedData.id,
                        name: updatedData.name,
                        description: updatedData.description,
                        unitprice: updatedData.unitprice,
                        date_added: updatedData.createdAt,
                        imgurl: updatedData.imgurl,
                        quantity: updatedData.quantity,
                        isdeleted: updatedData.isDeleted,
                        createdAt: updatedData.createdAt,
                        brandId: updatedData.brandId,
                        categoryId: updatedData.categoryId,
                        brand: updatedData.Brand.name,
                        category: updatedData.Category.name
                    }
                }
            };
        } catch (error) {
            throw new Error('Error updating product: ' + error.message);
        }
    }

    async softDeleteProduct(id) {
        try {
            const [updatedRows] = await this.Product.update(
                { isDeleted: true }, // Fields to update
                { where: { id } }    // Condition to match the product
            );
    
            if (updatedRows === 0) {
                return { success: false, message: 'Product not found' };
            }
    
            return { success: true, message: 'Product deleted successfully' };
        } catch (error) {
            console.error('Error deleting product:', error);
            return { success: false, message: 'Error deleting product' };
        }
    }
};

module.exports = ProductService;