const { Sequelize } = require("sequelize");

const sequelize = new Sequelize("rating_system", "appuser", "YourStrongPassword!", {
  host: "localhost",
  dialect: "mysql",
  logging: false,
});

module.exports = sequelize;
