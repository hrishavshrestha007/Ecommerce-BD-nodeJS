/*class SearchService {
    constructor(db) {
        this.db = db;
    }

    async search(query, res) {
        const sql = `
            SELECT P.*,
            C.name AS categoryName,
            B.name AS brandName
            FROM Products P
            LEFT JOIN Categories C ON P.categoryId = C.id
            LEFT JOIN Brands B ON P.brandId = B.id
            WHERE 
                P.name LIKE ? OR
                C.name LIKE ? OR
                B.name LIKE ?
        `;
        
        const searchTerm = `%${query}%`;
        const values = [searchTerm, searchTerm, searchTerm];

        try {
            const [results] = await this.db.query(sql, values);

            if (results.length === 0) {
                return res.status(404).json({ message: 'No products found' });
            }

            // Format results to match expected structure
            const formattedResults = results.map(product => ({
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
                brand: product.brandName || null,
                category: product.categoryName || null
            }));

            res.json({ count: formattedResults.length, formattedResults });
        } catch (err) {
            res.status(500).json({ error: 'Server error', details: err.message });
        }
    }

    async searchByCategory(category) {
        try {
            const query = `SELECT p.* 
                FROM products p
                JOIN categories c ON p.categoryId = c.id
                WHERE c.name = 'TVs';`
            const [results] = await this.db.execute(query, [category]);
            return results;
        } catch (error) {
            throw new Error('Error searching by category: ' + error.message);
        }
    }

    async searchByBrands(brand) {
        try {
            const query = `SELECT p.* 
                FROM products p
                JOIN brands b ON p.brandId = b.id
                WHERE b.name = ?;`;
            const [results] = await this.db.execute(query, [brand]);
            return results;
        } catch (error) {
            throw new Error('Error searching by brand: ' + error.message);
        }
    }
}*/

class SearchService {
    constructor(db) {
        this.db = db;
    }

    async searchProducts({ query, category, brand }) {
        try {
            // Base query matching your exact schema
            let sql = `
                SELECT 
                    products.id,
                    products.name,
                    products.description,
                    products.unitPrice AS unitprice,
                    products.imgUrl AS imgurl,
                    products.quantity,
                    products.isDeleted AS isdeleted,
                    products.createdAt,
                    products.updatedAt,
                    brands.name AS brand,
                    categories.name AS category
                FROM products
                LEFT JOIN brands ON products.brandId = brands.id
                LEFT JOIN categories ON products.categoryId = categories.id
                WHERE products.isDeleted = 0
            `;

            const conditions = [];
            const params = [];

            // Search conditions
            if (query) {
                conditions.push('products.name LIKE ?');
                params.push(`%${query}%`);
            }

            if (category) {
                conditions.push('categories.name = ?');
                params.push(category);
            }

            if (brand) {
                conditions.push('brands.name = ?');
                params.push(brand);
            }

            if (conditions.length > 0) {
                sql += ' AND ' + conditions.join(' AND ');
            }

            // Count query
            const countSql = `
                SELECT COUNT(*) as total_count
                FROM products
                LEFT JOIN brands ON products.brandId = brands.id
                LEFT JOIN categories ON products.categoryId = categories.id
                WHERE products.isDeleted = 0
                ${conditions.length > 0 ? 'AND ' + conditions.join(' AND ') : ''}
            `;

            console.log('Executing search query:', sql);
            console.log('With parameters:', params);

            // Execute both queries in parallel
            const [results, countResult] = await Promise.all([
                this.db.query(sql, params),
                this.db.query(countSql, params)
            ]);

            return {
                count: countResult[0][0]?.total_count || 0,
                items: results[0] || []
            };

        } catch (err) {
            console.error('Database error details:', {
                message: err.message,
                sql: err.sql,
                parameters: err.parameters,
                stack: err.stack
            });
            throw new Error(`Search failed: ${err.message}`);
        }
    }
}

module.exports = SearchService;

module.exports = SearchService;