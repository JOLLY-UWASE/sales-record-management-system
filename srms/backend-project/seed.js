const mysql = require('mysql2');
require('dotenv').config();

const seed = async () => {
  const conn = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'srms'
  });

  const db = conn.promise();

  try {
    console.log('Seeding database...');

    await db.query(`INSERT IGNORE INTO customers (firstName, lastName, telephone, address) VALUES
      ('Jean', 'Pierre', '+250788123456', 'Kigali, Rwanda'),
      ('Alice', 'Mukamana', '+250788234567', 'Huye, Southern Province'),
      ('Patrick', 'Habimana', '+250788345678', 'Musanze, Northern Province'),
      ('Diane', 'Uwimana', '+250788456789', 'Rubavu, Western Province'),
      ('Eric', 'Niyonzima', '+250788567890', 'Nyagatare, Eastern Province')
    `);
    console.log('Customers seeded.');

    await db.query(`INSERT IGNORE INTO products (productName, quantitySold, unitPrice) VALUES
      ('Laptop HP EliteBook', 5, 850000.00),
      ('Smartphone Samsung Galaxy', 12, 350000.00),
      ('Wireless Headphones', 20, 45000.00),
      ('LED Monitor 24"', 8, 120000.00),
      ('Keyboard & Mouse Combo', 15, 25000.00)
    `);
    console.log('Products seeded.');

    await db.query(`INSERT IGNORE INTO sales (customerNumber, productCode, salesDate, paymentMethod, totalAmountPaid) VALUES
      (1, 1, CURDATE(), 'Cash', 850000.00),
      (2, 2, CURDATE(), 'Mobile Money', 350000.00),
      (3, 3, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Bank Transfer', 45000.00),
      (4, 4, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Cash', 120000.00),
      (5, 5, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Mobile Money', 25000.00)
    `);
    console.log('Sales seeded.');

    console.log('Seeding complete!');
  } catch (err) {
    console.error('Seed error:', err.message);
  } finally {
    await db.end();
    process.exit(0);
  }
};

seed();
