module.exports = (sequelize, DataTypes) => {
  const Order = sequelize.define('Order', {
    orderNumber: {
      type: DataTypes.STRING(8),
      allowNull: false,
      unique: true
    },
    status: {
      type: DataTypes.ENUM('In Progress', 'Ordered', 'Completed'),
      defaultValue: 'In Progress'
    },
    total: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    membershipId: { // Add this field explicitly
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Memberships', // Ensure this matches your Membership table name
        key: 'id'
      }
    }
  }, {
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  });

  Order.associate = models => {
    Order.belongsTo(models.User, { foreignKey: 'userId' });
    Order.belongsTo(models.Membership, { foreignKey: 'membershipId'});
    Order.hasMany(models.OrderItem, { foreignKey: 'orderId' });
  };

  return Order;
};