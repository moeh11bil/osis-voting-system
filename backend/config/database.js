require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASS,
    {
        host: process.env.DB_HOST,
        dialect: process.env.DB_DIALECT || 'mysql',
    }
);

// Test connection
sequelize.authenticate()
    .then(() => console.log(`Database connected to ${process.env.DB_DIALECT || 'mysql'}.`))
    .catch(err => console.error('Unable to connect to database:', err));

module.exports = sequelize;