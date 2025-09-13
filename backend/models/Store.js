const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");

const Store = sequelize.define("Store", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  address: { type: DataTypes.STRING(400) },
  created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  tableName: "stores",
  timestamps: false
});

// Relationships
Store.belongsTo(User, { foreignKey: "owner_id", as: "owner", onDelete: "CASCADE" });
User.hasMany(Store, { foreignKey: "owner_id", as: "stores", onDelete: "CASCADE" });



module.exports = Store;
