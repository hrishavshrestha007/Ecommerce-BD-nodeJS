class ProductService {
    constructor(db) {
        this.db = db;
        this.Product = db.Product;
    }
    
    async getAllProducts() {
        try {
            const products = await this.Product.findAll({
                where: { isDeleted: false },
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
                BrandId: product.brandId,
                CategoryId: product.categoryId,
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
                        BrandId: productData.BrandId,
                        CategoryId: productData.CategoryId,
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
            const product = await this.products.create(productData);
            return product;
        } catch (error) {
            throw new Error('Error creating product: ' + error.message);
        }
    }

    async updateProduct(id, productData) {
        try {
            const product = await this.products.findByPk(id);
            if (!product) {
                throw new Error('Product not found');
            }
            await product.update(productData);
            return product;
        } catch (error) {
            throw new Error('Error updating product: ' + error.message);
        }
    }
}

module.exports = ProductService;