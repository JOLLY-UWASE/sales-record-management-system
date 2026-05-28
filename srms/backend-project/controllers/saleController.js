const { promisePool } = require('../config/database');

exports.getSales = async (req, res) => {
  try {
    const { search } = req.query;
    let query = `
      SELECT s.*, c.firstName, c.lastName, c.telephone, p.productName, p.unitPrice
      FROM sales s
      JOIN customers c ON s.customerNumber = c.customerNumber
      JOIN products p ON s.productCode = p.productCode
    `;
    let params = [];

    if (search) {
      query += ' WHERE c.firstName LIKE ? OR c.lastName LIKE ? OR p.productName LIKE ? OR s.paymentMethod LIKE ?';
      const s = `%${search}%`;
      params = [s, s, s, s];
    }

    query += ' ORDER BY s.invoiceNumber DESC';
    const [rows] = await promisePool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error('Get sales error:', err);
    res.status(500).json({ message: 'Error fetching sales.' });
  }
};

exports.getSale = async (req, res) => {
  try {
    const [rows] = await promisePool.query(
      `SELECT s.*, c.firstName, c.lastName, c.telephone, c.address, p.productName, p.unitPrice
       FROM sales s
       JOIN customers c ON s.customerNumber = c.customerNumber
       JOIN products p ON s.productCode = p.productCode
       WHERE s.invoiceNumber = ?`,
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Sale not found.' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Get sale error:', err);
    res.status(500).json({ message: 'Error fetching sale.' });
  }
};

exports.createSale = async (req, res) => {
  try {
    const { customerNumber, productCode, salesDate, paymentMethod, totalAmountPaid } = req.body;

    if (!customerNumber || !productCode || !salesDate || !paymentMethod || totalAmountPaid === undefined) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const [result] = await promisePool.query(
      'INSERT INTO sales (customerNumber, productCode, salesDate, paymentMethod, totalAmountPaid) VALUES (?, ?, ?, ?, ?)',
      [customerNumber, productCode, salesDate, paymentMethod, totalAmountPaid]
    );

    await promisePool.query(
      'UPDATE products SET quantitySold = quantitySold + 1 WHERE productCode = ?',
      [productCode]
    );

    const [created] = await promisePool.query(
      `SELECT s.*, c.firstName, c.lastName, p.productName
       FROM sales s
       JOIN customers c ON s.customerNumber = c.customerNumber
       JOIN products p ON s.productCode = p.productCode
       WHERE s.invoiceNumber = ?`,
      [result.insertId]
    );

    res.status(201).json(created[0]);
  } catch (err) {
    console.error('Create sale error:', err);
    res.status(500).json({ message: 'Error creating sale.' });
  }
};

exports.updateSale = async (req, res) => {
  try {
    const { customerNumber, productCode, salesDate, paymentMethod, totalAmountPaid } = req.body;

    if (!customerNumber || !productCode || !salesDate || !paymentMethod || totalAmountPaid === undefined) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const [result] = await promisePool.query(
      'UPDATE sales SET customerNumber = ?, productCode = ?, salesDate = ?, paymentMethod = ?, totalAmountPaid = ? WHERE invoiceNumber = ?',
      [customerNumber, productCode, salesDate, paymentMethod, totalAmountPaid, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Sale not found.' });
    }

    const [updated] = await promisePool.query(
      `SELECT s.*, c.firstName, c.lastName, p.productName
       FROM sales s
       JOIN customers c ON s.customerNumber = c.customerNumber
       JOIN products p ON s.productCode = p.productCode
       WHERE s.invoiceNumber = ?`,
      [req.params.id]
    );

    res.json(updated[0]);
  } catch (err) {
    console.error('Update sale error:', err);
    res.status(500).json({ message: 'Error updating sale.' });
  }
};

exports.deleteSale = async (req, res) => {
  try {
    const [sale] = await promisePool.query(
      'SELECT productCode FROM sales WHERE invoiceNumber = ?',
      [req.params.id]
    );

    const [result] = await promisePool.query(
      'DELETE FROM sales WHERE invoiceNumber = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Sale not found.' });
    }

    if (sale.length > 0) {
      await promisePool.query(
        'UPDATE products SET quantitySold = GREATEST(quantitySold - 1, 0) WHERE productCode = ?',
        [sale[0].productCode]
      );
    }

    res.json({ message: 'Sale deleted successfully.' });
  } catch (err) {
    console.error('Delete sale error:', err);
    res.status(500).json({ message: 'Error deleting sale.' });
  }
};
