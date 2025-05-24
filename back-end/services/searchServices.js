class SearchService {
    constructor(db) {
        this.db = db;
    }

    async search(type, query, res) {
            let sql;
            let values;
            switch (type) {
                case 'product':
                    sql = `select * from Products where name like ?`;
                    values = [`%${query}%`];
                    break;
                case 'category':
                    sql = `select P.* from Products P left join Categories C on P.categoryId = C.id where C.name = ?`;
                    values = [query];
                    break;
                case 'brand':
                    sql = `select P.* from Products P left join Brands B on P.brandId = B.id where B.name = ?`;
                    values = [query];
                    break;
            }

            try {
                const [results] = await this.db.query(sql, values);
                console.log('Search results:', results);
                res.json({ count: results.length, results });
            } catch (err) {
                res.status(500).json({ error: 'Server error', details: err.message });
            }
    }
}

module.exports = SearchService;