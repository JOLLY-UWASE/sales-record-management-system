const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'srms',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const promisePool = pool.promise();

const createDatabaseAndTables = async () => {
  const initConn = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || ''
  });

  const initPromise = initConn.promise();

  try {
    await initPromise.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'srms'}\``);
    console.log('Database ensured.');

    await initPromise.query(`USE \`${process.env.DB_NAME || 'srms'}\``);

    await initPromise.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100) NOT NULL UNIQUE,
        email VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'sales_officer',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Users table ensured.');

    await initPromise.query(`
      CREATE TABLE IF NOT EXISTS customers (
        customerNumber INT AUTO_INCREMENT PRIMARY KEY,
        firstName VARCHAR(100) NOT NULL,
        lastName VARCHAR(100) NOT NULL,
        telephone VARCHAR(20) NOT NULL,
        address TEXT NOT NULL
      )
    `);
    console.log('Customers table ensured.');

    await initPromise.query(`
      CREATE TABLE IF NOT EXISTS products (
        productCode INT AUTO_INCREMENT PRIMARY KEY,
        productName VARCHAR(200) NOT NULL,
        quantitySold INT NOT NULL DEFAULT 0,
        unitPrice DECIMAL(12,2) NOT NULL
      )
    `);
    console.log('Products table ensured.');

    await initPromise.query(`
      CREATE TABLE IF NOT EXISTS sales (
        invoiceNumber INT AUTO_INCREMENT PRIMARY KEY,
        customerNumber INT NOT NULL,
        productCode INT NOT NULL,
        salesDate DATE NOT NULL,
        paymentMethod VARCHAR(50) NOT NULL,
        totalAmountPaid DECIMAL(12,2) NOT NULL,
        FOREIGN KEY (customerNumber) REFERENCES customers(customerNumber) ON DELETE CASCADE ON UPDATE CASCADE,
        FOREIGN KEY (productCode) REFERENCES products(productCode) ON DELETE CASCADE ON UPDATE CASCADE
      )
    `);
    console.log('Sales table ensured.');

    console.log('All tables created successfully.');
  } catch (err) {
    console.error('Database initialization error:', err.message);
    throw err;
  } finally {
    await initPromise.end();
  }
};

module.exports = { promisePool, createDatabaseAndTables };
