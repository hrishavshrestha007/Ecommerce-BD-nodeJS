const request = require('supertest');
const app = require('../app');
const db = require('../models');
const initTest = require('../utils/initializeDB');

require('dotenv').config();

describe('CRUD API Tests', () => {
    let token;
    let userId;

    const validUser = {
        username: 'Admin',
        password: 'P@ssword2023'
    };

    beforeAll(async () => {
        // Sync the database before running tests
        await initTest(db);

        // Authenticate and get token
        const loginResponse = await request(app)
            .post('/auth/login') // Adjust this to your actual login endpoint
            .send(validUser);
        
        token = loginResponse.body.token || loginResponse.body.data.token;
        expect(token).toBeDefined();
    });

    test('1. Add a category with the name TEST_CATEGORY', async () => {
        const response = await request(app)
            .post('/categories')
            .send({ name: 'TEST_CATEGORY' })
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(201);
        expect(response.body.data.name).toBe('TEST_CATEGORY');
    });

    test('2. Add a brand with the name TEST_BRAND', async () => {
        const response = await request(app)
            .post('/brands')
            .send({ name: 'TEST_BRAND' })
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(201);
        // Adjust based on your actual response structure
        const brandData = response.body.data?.data || response.body.data;
        expect(brandData.name).toBe('TEST_BRAND');
    });

    test('3. Add a product with the name TEST_PRODUCT', async () => {
        // First get brand and category IDs
        const brandsResponse = await request(app)
            .get('/brands')
            .set('Authorization', `Bearer ${token}`);
    
        const categoriesResponse = await request(app)
            .get('/categories')
            .set('Authorization', `Bearer ${token}`);
    
        const testBrand = (brandsResponse.body.data?.data || brandsResponse.body.data)
            .find(b => b.name === 'TEST_BRAND');
        const testCategory = (categoriesResponse.body.data?.data || categoriesResponse.body.data)
            .find(c => c.name === 'TEST_CATEGORY');
    
        expect(testBrand).toBeDefined();
        expect(testCategory).toBeDefined();
    
        const productData = {
            name: 'TEST_PRODUCT',
            description: 'Test description',
            unitPrice: 99.99,
            brandId: testBrand.id,
            categoryId: testCategory.id,
            quantity: 10,
            imgUrl: 'https://example.com/test-product.jpg'
        };
    
        const response = await request(app)
            .post('/products')
            .send(productData)
            .set('Authorization', `Bearer ${token}`);
    
        console.log('Product creation response:', response.body);
    
        expect(response.status).toBe(201);
        expect(response.body.status).toBe('success');
        const product = response.body.data?.data || response.body.data;
        expect(product.name).toBe('TEST_PRODUCT');
    });

    test('4. Get the newly created TEST_PRODUCT', async () => {
        const response = await request(app)
            .get('/products')
            .query({ name: 'TEST_PRODUCT' })
            .set('Authorization', `Bearer ${token}`);

        console.log('Product GET response:', response.body);

        expect(response.status).toBe(200);
        expect(response.body.data).toBeDefined();
        
        const products = response.body.data?.data || response.body.data;
        expect(Array.isArray(products)).toBe(true);

        const product = products.find(p => p.name === 'TEST_PRODUCT');
        expect(product).toBeDefined();
        expect(product.name).toBe('TEST_PRODUCT');
    });

    test('5. Change the category name TEST_CATEGORY to TEST_CATEGORY2', async () => {
        // First get the category ID for TEST_CATEGORY
        const categoriesResponse = await request(app)
            .get('/categories')
            .set('Authorization', `Bearer ${token}`);

        console.log('Initial GET /categories Response:', categoriesResponse.body);

        // Find the test category - adjust based on actual response structure
        const testCategory = categoriesResponse.body.data.find(c => c.name === 'TEST_CATEGORY');
        expect(testCategory).toBeDefined();
        console.log('Found TEST_CATEGORY:', testCategory);

        // Now update the category using its ID
        const updateResponse = await request(app)
            .put(`/categories/${testCategory.id}`)
            .send({ name: 'TEST_CATEGORY2' })
            .set('Authorization', `Bearer ${token}`);

        console.log('PUT /categories Response:', updateResponse.body);

        // Verify update was successful
        expect(updateResponse.status).toBe(200);
        expect(updateResponse.body.data.message).toBe('Category updated successfully.');

        // Verify the change by fetching the category again
        const updatedCategoryResponse = await request(app)
            .get(`/categories/${testCategory.id}`)
            .set('Authorization', `Bearer ${token}`);

        console.log('GET updated category Response:', updatedCategoryResponse.body);

        // Handle different possible response structures
        const updatedCategory = updatedCategoryResponse.body.data?.data ||
            updatedCategoryResponse.body.data;

        expect(updatedCategory.name).toBe('TEST_CATEGORY2');
    });

    test('6. Change the brand name TEST_BRAND to TEST_BRAND2', async () => {
        // First get the brand ID for TEST_BRAND
        const brandsResponse = await request(app)
            .get('/brands')
            .set('Authorization', `Bearer ${token}`);

        console.log('Initial GET /brands Response:', brandsResponse.body);

        // Find the test brand - adjust based on actual response structure
        const testBrand = brandsResponse.body.data.find(b => b.name === 'TEST_BRAND');
        expect(testBrand).toBeDefined();
        console.log('Found TEST_BRAND:', testBrand);

        // Now update the brand using its ID
        const updateResponse = await request(app)
            .put(`/brands/${testBrand.id}`)
            .send({ name: 'TEST_BRAND2' })
            .set('Authorization', `Bearer ${token}`);

        console.log('PUT /brands Response:', updateResponse.body);

        // Verify update was successful
        expect(updateResponse.status).toBe(200);
        expect(updateResponse.body.data.message).toBe('Brand updated successfully.');

        // Verify the change by fetching the brand again
        const updatedBrandResponse = await request(app)
            .get(`/brands/${testBrand.id}`)
            .set('Authorization', `Bearer ${token}`);

        console.log('GET updated brand Response:', updatedBrandResponse.body);

        // Handle different possible response structures
        const updatedBrand = updatedBrandResponse.body.data?.data ||
            updatedBrandResponse.body.data;

        expect(updatedBrand.name).toBe('TEST_BRAND2');
    });

    test('7. Get the product TEST_PRODUCT with all the information, including the category and brand name.', async () => {
        const response = await request(app)
            .get('/products')
            .query({ name: 'TEST_PRODUCT' })
            .set('Authorization', `Bearer ${token}`);
    
        expect(response.status).toBe(200);
        expect(response.body.data).toBeDefined();
        expect(Array.isArray(response.body.data.data)).toBe(true);
    
        const product = response.body.data.data.find(p => p.name === 'TEST_PRODUCT');
        console.log('Fetched product:', product); // Debugging log
    
        expect(product).toBeDefined();
        expect(product.name).toBe('TEST_PRODUCT');

        // Debugging logs for brand and category
    console.log('Product brand:', product.brand);
    console.log('Product category:', product.category);
    
        // Check if brand, category exists and has a name
        expect(product.brand).toBe('TEST_BRAND2'); // Updated brand name
        expect(product.category).toBe('TEST_CATEGORY2'); // Updated category name
    });

    test ('8. Delete the TEST_PRODUCT', async () => {
        const productsResponse = await request(app)
            .get('/products')
            .query({ name: 'TEST_PRODUCT' })
            .set('Authorization', `Bearer ${token}`);

        const testProduct = productsResponse.body.data.data.find(p => p.name === 'TEST_PRODUCT');
        expect(testProduct).toBeDefined();

        const deleteResponse = await request(app)
            .delete(`/products/${testProduct.id}`)
            .set('Authorization', `Bearer ${token}`);

            expect(deleteResponse.status).toBe(200);
            expect(deleteResponse.body.data.message).toBe('Product deleted successfully');
    });
});