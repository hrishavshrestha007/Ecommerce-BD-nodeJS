module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', { // User model definition
    firstname: {
      type: DataTypes.STRING,
      allowNull: false
    },
    lastname: {
      type: DataTypes.STRING,
      allowNull: false
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    encryptedPassword: { 
      type: DataTypes.BLOB,  
      allowNull: false,
    },
    salt: { 
      type: DataTypes.BLOB,  
      allowNull: false,
    },
    address: {
      type: DataTypes.STRING,
      allowNull: false
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false
    },
    roleId: { // User role ID
      type: DataTypes.INTEGER,
      defaultValue: 2 // Default to 'User' role
    },
    membershipId: { // User membership ID
      type: DataTypes.INTEGER,
      defaultValue: 1 // Default to 'Bronze' membership
    }
  }, {
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  });

  User.associate = models => {
    User.belongsTo(models.Role, { foreignKey: 'roleId' });
    User.belongsTo(models.Membership, { foreignKey: 'membershipId' });
    User.hasMany(models.Cart, { foreignKey: 'userId' });
    User.hasMany(models.Order, { foreignKey: 'userId' });
  };

  return User;
};