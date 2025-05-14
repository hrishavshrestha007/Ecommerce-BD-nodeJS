module.exports = (sequelize, DataTypes) => {
    const Cart = sequelize.define('Cart', {}, {
      timestamps: true,
      createdAt: 'createdAt',
      updatedAt: 'updatedAt'
    });
  
    Cart.associate = models => {
      Cart.belongsTo(models.User, { foreignKey: 'userId' });
      Cart.hasMany(models.CartItem, { foreignKey: 'cartId' });
    };
  
    return Cart;
  };