require('dotenv').config();
const { sequelize } = require('../models');
const { Role, Membership, User, Brand, Category, Product } = require('../models');
const bcrypt = require('bcrypt');
const axios = require('axios');

async function initializeDatabase() {
  try {
    await sequelize.sync({ force: true });
    console.log('Database synchronized');

    // 1. Create Roles and Memberships
    await Role.bulkCreate([
      { id: 1, name: 'Admin' },
      { id: 2, name: 'User' }
    ]);

    await Membership.bulkCreate([
      { id: 1, name: 'Bronze', minItems: 0, discountPercent: 0 },
      { id: 2, name: 'Silver', minItems: 15, discountPercent: 15 },
      { id: 3, name: 'Gold', minItems: 30, discountPercent: 30 }
    ]);

    // 2. Create Admin User
    const hashedPassword = await bcrypt.hash('P@ssword2023', 10);
    const salt = await bcrypt.genSalt(10);
    await User.create({
      username: 'Admin',
      email: 'admin@noroff.no',
      password: hashedPassword,
      encryptedPassword: hashedPassword,
      salt: salt,
      firstname: 'Admin',
      lastname: 'Support',
      address: 'Online',
      phone: '911',
      roleId: 1,
      membershipId: 1
    });

    // 3. Fetch and process products
    let productsData = [];
    try {
      const response = await axios.get('http://backend.restapi.co.za/items/products');
      //console.log('API response:', response.data);
      if (Array.isArray(response.data)) {
        productsData = response.data;
      } else if (response.data.data) {
        productsData = response.data.data;
      } else {
        throw new Error('Unexpected API response structure');
      }
    } catch (apiError) {
      console.error('API Error:', apiError.message);
      throw new Error('Product initialization failed');
    }

    // 4. Create Brands and Categories
    const brands = [...new Set(productsData.map(p => p.brand))].filter(Boolean);
    const categories = [...new Set(productsData.map(p => p.category))].filter(Boolean);

    await Brand.bulkCreate(brands.map((name, index) => ({
      id: index + 1,
      name
    })));

    await Category.bulkCreate(categories.map((name, index) => ({
      id: index + 1,
      name
    })));

    // 5. Create Products
    await Product.bulkCreate(productsData.map(product => ({
      name: product.name || 'Unnamed Product',
      description: product.description || 'No description',
      unitPrice: product.unitprice || 0,
      imgUrl: product.imgurl || '',
      quantity: product.quantity || 10,
      brandId: brands.indexOf(product.brand) + 1,
      categoryId: categories.indexOf(product.category) + 1
    })));

    console.log('Database initialized successfully!');
    return { success: true, message: 'Database initialized successfully' };
  } catch (error) {
    console.error('Initialization failed:', error);
    return { success: false, message: error.message || 'Unknown error occurred' };
  }
}
module.exports = initializeDatabase;