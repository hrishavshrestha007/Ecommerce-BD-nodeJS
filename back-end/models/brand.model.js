module.exports = (sequelize, DataTypes) => {
    const Brand = sequelize.define('Brand', {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      }
    }, {
      timestamps: true,
      createdAt: 'createdAt',
      updatedAt: 'updatedAt'
    });
  
    Brand.associate = models => {
      Brand.hasMany(models.Product, { foreignKey: 'brandId' });
    };
  
    return Brand;
  };