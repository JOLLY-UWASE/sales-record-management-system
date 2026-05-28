const { promisePool } = require('../config/database');

exports.getProducts = async (req, res) => {
  try {
    const { search } = req.query;
    let query = 'SELECT * FROM products';
    let params = [];

    if (search) {
      query += ' WHERE productName LIKE ?';
      params = [`%${search}%`];
    }

    query += ' ORDER BY productCode DESC';
    const [rows] = await promisePool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ message: 'Error fetching products.' });
  }
};

exports.getProduct = async (req, res) => {
  try {
    const [rows] = await promisePool.query(
      'SELECT * FROM products WHERE productCode = ?',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Get product error:', err);
    res.status(500).json({ message: 'Error fetching product.' });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { productName, quantitySold, unitPrice } = req.body;

    if (!productName || quantitySold === undefined || unitPrice === undefined) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const [result] = await promisePool.query(
      'INSERT INTO products (productName, quantitySold, unitPrice) VALUES (?, ?, ?)',
      [productName, quantitySold || 0, unitPrice]
    );

    const [created] = await promisePool.query(
      'SELECT * FROM products WHERE productCode = ?',
      [result.insertId]
    );

    res.status(201).json(created[0]);
  } catch (err) {
    console.error('Create product error:', err);
    res.status(500).json({ message: 'Error creating product.' });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { productName, quantitySold, unitPrice } = req.body;

    if (!productName || quantitySold === undefined || unitPrice === undefined) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const [result] = await promisePool.query(
      'UPDATE products SET productName = ?, quantitySold = ?, unitPrice = ? WHERE productCode = ?',
      [productName, quantitySold, unitPrice, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const [updated] = await promisePool.query(
      'SELECT * FROM products WHERE productCode = ?',
      [req.params.id]
    );

    res.json(updated[0]);
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({ message: 'Error updating product.' });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const [result] = await promisePool.query(
      'DELETE FROM products WHERE productCode = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
    console.error('Delete product error:', err);
    res.status(500).json({ message: 'Error deleting product.' });
  }
};
