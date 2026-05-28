const { promisePool } = require('../config/database');

exports.getCustomers = async (req, res) => {
  try {
    const { search } = req.query;
    let query = 'SELECT * FROM customers';
    let params = [];

    if (search) {
      query += ' WHERE firstName LIKE ? OR lastName LIKE ? OR telephone LIKE ?';
      const s = `%${search}%`;
      params = [s, s, s];
    }

    query += ' ORDER BY customerNumber DESC';
    const [rows] = await promisePool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error('Get customers error:', err);
    res.status(500).json({ message: 'Error fetching customers.' });
  }
};

exports.getCustomer = async (req, res) => {
  try {
    const [rows] = await promisePool.query(
      'SELECT * FROM customers WHERE customerNumber = ?',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Customer not found.' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Get customer error:', err);
    res.status(500).json({ message: 'Error fetching customer.' });
  }
};

exports.createCustomer = async (req, res) => {
  try {
    const { firstName, lastName, telephone, address } = req.body;

    if (!firstName || !lastName || !telephone || !address) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const [result] = await promisePool.query(
      'INSERT INTO customers (firstName, lastName, telephone, address) VALUES (?, ?, ?, ?)',
      [firstName, lastName, telephone, address]
    );

    const [created] = await promisePool.query(
      'SELECT * FROM customers WHERE customerNumber = ?',
      [result.insertId]
    );

    res.status(201).json(created[0]);
  } catch (err) {
    console.error('Create customer error:', err);
    res.status(500).json({ message: 'Error creating customer.' });
  }
};

exports.updateCustomer = async (req, res) => {
  try {
    const { firstName, lastName, telephone, address } = req.body;

    if (!firstName || !lastName || !telephone || !address) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const [result] = await promisePool.query(
      'UPDATE customers SET firstName = ?, lastName = ?, telephone = ?, address = ? WHERE customerNumber = ?',
      [firstName, lastName, telephone, address, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Customer not found.' });
    }

    const [updated] = await promisePool.query(
      'SELECT * FROM customers WHERE customerNumber = ?',
      [req.params.id]
    );

    res.json(updated[0]);
  } catch (err) {
    console.error('Update customer error:', err);
    res.status(500).json({ message: 'Error updating customer.' });
  }
};

exports.deleteCustomer = async (req, res) => {
  try {
    const [result] = await promisePool.query(
      'DELETE FROM customers WHERE customerNumber = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Customer not found.' });
    }

    res.json({ message: 'Customer deleted successfully.' });
  } catch (err) {
    console.error('Delete customer error:', err);
    res.status(500).json({ message: 'Error deleting customer.' });
  }
};
