const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");
const Store = require("./Store");

const Rating = sequelize.define("Rating", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  rating: {
    type: DataTypes.TINYINT,
    allowNull: false,
    validate: { min: 1, max: 5 }
  },
  created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, {
  tableName: "ratings",
  timestamps: false
});

// Relationships with proper cascade delete
Rating.belongsTo(User, { foreignKey: "user_id", as: "user", onDelete: "CASCADE" });
User.hasMany(Rating, { foreignKey: "user_id", as: "ratings", onDelete: "CASCADE" });

Rating.belongsTo(Store, { foreignKey: "store_id", as: "store", onDelete: "CASCADE" });
Store.hasMany(Rating, { foreignKey: "store_id", as: "ratings", onDelete: "CASCADE" });


module.exports = Rating;
