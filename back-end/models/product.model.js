module.exports = (sequelize, DataTypes) => {
  const Product = sequelize.define('Product', {
    name: { // Product name
      type: DataTypes.STRING,
      allowNull: false
    },
    description: { // Product description
      type: DataTypes.TEXT,
      allowNull: false
    },
    unitPrice: { // Price per unit of the product
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    imgUrl: { // URL of the product image
      type: DataTypes.STRING,
      allowNull: true,
      default: 'default_image_url.png'
    },
    quantity: { // Available quantity of the product
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    isDeleted: { // Indicates if the product is deleted (soft delete)
      type: DataTypes.BOOLEAN,
      defaultValue: false
    }
  }, { // Model options
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: 'updatedAt',
    hooks: {
      beforeCreate: (product) => {
        if (!product.imgUrl) {
          product.imgUrl = 'default_image_url.png';
        }
      }
    }
  });

  Product.associate = models => { // Define associations with other models
    Product.belongsTo(models.Brand, { foreignKey: 'brandId' }); // Each product belongs to a brand
    Product.belongsTo(models.Category, { foreignKey: 'categoryId' }); // Each product belongs to a category
    Product.hasMany(models.CartItem, { foreignKey: 'productId' }); // Each product can have multiple cart items
    Product.hasMany(models.OrderItem, { foreignKey: 'productId' }); // Each product can have multiple order items
  };

  return Product; // Define the Product model
};