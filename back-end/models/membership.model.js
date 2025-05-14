module.exports = (sequelize, DataTypes) => {
    const Membership = sequelize.define('Membership', {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },
      minItems: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      discountPercent: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false
      }
    }, {
      timestamps: false
    });
  
    Membership.associate = models => {
      Membership.hasMany(models.User, { foreignKey: 'membershipId' });
    };
  
    return Membership;
  };