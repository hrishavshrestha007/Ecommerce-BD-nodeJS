class SearchService {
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
}

module.exports = SearchService;