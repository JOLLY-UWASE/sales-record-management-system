const { promisePool } = require('../config/database');

exports.getDashboardStats = async (req, res) => {
  try {
    const [customerCount] = await promisePool.query('SELECT COUNT(*) AS total FROM customers');
    const [productCount] = await promisePool.query('SELECT COUNT(*) AS total FROM products');
    const [saleCount] = await promisePool.query('SELECT COUNT(*) AS total FROM sales');
    const [revenue] = await promisePool.query('SELECT COALESCE(SUM(totalAmountPaid), 0) AS total FROM sales');

    const [recentSales] = await promisePool.query(
      `SELECT s.*, c.firstName, c.lastName, p.productName
       FROM sales s
       JOIN customers c ON s.customerNumber = c.customerNumber
       JOIN products p ON s.productCode = p.productCode
       ORDER BY s.invoiceNumber DESC LIMIT 5`
    );

    res.json({
      totalCustomers: customerCount[0].total,
      totalProducts: productCount[0].total,
      totalSales: saleCount[0].total,
      totalRevenue: revenue[0].total,
      recentSales
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ message: 'Error fetching dashboard stats.' });
  }
};

exports.getDailyReport = async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date || new Date().toISOString().split('T')[0];

    const [sales] = await promisePool.query(
      `SELECT s.*, c.firstName, c.lastName, p.productName, p.unitPrice
       FROM sales s
       JOIN customers c ON s.customerNumber = c.customerNumber
       JOIN products p ON s.productCode = p.productCode
       WHERE s.salesDate = ?
       ORDER BY s.invoiceNumber DESC`,
      [targetDate]
    );

    const [summary] = await promisePool.query(
      `SELECT COUNT(*) AS totalSales, COALESCE(SUM(totalAmountPaid), 0) AS totalRevenue,
              COUNT(DISTINCT customerNumber) AS uniqueCustomers
       FROM sales WHERE salesDate = ?`,
      [targetDate]
    );

    const [paymentMethods] = await promisePool.query(
      `SELECT paymentMethod, COUNT(*) AS count, SUM(totalAmountPaid) AS total
       FROM sales WHERE salesDate = ?
       GROUP BY paymentMethod`,
      [targetDate]
    );

    res.json({ date: targetDate, sales, summary: summary[0], paymentMethods });
  } catch (err) {
    console.error('Daily report error:', err);
    res.status(500).json({ message: 'Error generating daily report.' });
  }
};

exports.getWeeklyReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    let start = startDate;
    let end = endDate;

    if (!start || !end) {
      const now = new Date();
      const dayOfWeek = now.getDay();
      start = new Date(now);
      start.setDate(now.getDate() - dayOfWeek);
      end = new Date(now);
      end.setDate(start.getDate() + 6);
      start = start.toISOString().split('T')[0];
      end = end.toISOString().split('T')[0];
    }

    const [sales] = await promisePool.query(
      `SELECT s.*, c.firstName, c.lastName, p.productName, p.unitPrice
       FROM sales s
       JOIN customers c ON s.customerNumber = c.customerNumber
       JOIN products p ON s.productCode = p.productCode
       WHERE s.salesDate BETWEEN ? AND ?
       ORDER BY s.salesDate DESC`,
      [start, end]
    );

    const [summary] = await promisePool.query(
      `SELECT COUNT(*) AS totalSales, COALESCE(SUM(totalAmountPaid), 0) AS totalRevenue,
              COUNT(DISTINCT customerNumber) AS uniqueCustomers
       FROM sales WHERE salesDate BETWEEN ? AND ?`,
      [start, end]
    );

    const [dailyBreakdown] = await promisePool.query(
      `SELECT salesDate, COUNT(*) AS count, SUM(totalAmountPaid) AS total
       FROM sales WHERE salesDate BETWEEN ? AND ?
       GROUP BY salesDate ORDER BY salesDate`,
      [start, end]
    );

    res.json({ startDate: start, endDate: end, sales, summary: summary[0], dailyBreakdown });
  } catch (err) {
    console.error('Weekly report error:', err);
    res.status(500).json({ message: 'Error generating weekly report.' });
  }
};

exports.getMonthlyReport = async (req, res) => {
  try {
    const { year, month } = req.query;
    const targetYear = year || new Date().getFullYear();
    const targetMonth = month || (new Date().getMonth() + 1);

    const [sales] = await promisePool.query(
      `SELECT s.*, c.firstName, c.lastName, p.productName, p.unitPrice
       FROM sales s
       JOIN customers c ON s.customerNumber = c.customerNumber
       JOIN products p ON s.productCode = p.productCode
       WHERE YEAR(s.salesDate) = ? AND MONTH(s.salesDate) = ?
       ORDER BY s.salesDate DESC`,
      [targetYear, targetMonth]
    );

    const [summary] = await promisePool.query(
      `SELECT COUNT(*) AS totalSales, COALESCE(SUM(totalAmountPaid), 0) AS totalRevenue,
              COUNT(DISTINCT customerNumber) AS uniqueCustomers
       FROM sales WHERE YEAR(salesDate) = ? AND MONTH(salesDate) = ?`,
      [targetYear, targetMonth]
    );

    const [dailyBreakdown] = await promisePool.query(
      `SELECT salesDate, COUNT(*) AS count, SUM(totalAmountPaid) AS total
       FROM sales WHERE YEAR(salesDate) = ? AND MONTH(salesDate) = ?
       GROUP BY salesDate ORDER BY salesDate`,
      [targetYear, targetMonth]
    );

    const [paymentMethods] = await promisePool.query(
      `SELECT paymentMethod, COUNT(*) AS count, SUM(totalAmountPaid) AS total
       FROM sales WHERE YEAR(salesDate) = ? AND MONTH(salesDate) = ?
       GROUP BY paymentMethod`,
      [targetYear, targetMonth]
    );

    res.json({
      year: targetYear,
      month: targetMonth,
      sales,
      summary: summary[0],
      dailyBreakdown,
      paymentMethods
    });
  } catch (err) {
    console.error('Monthly report error:', err);
    res.status(500).json({ message: 'Error generating monthly report.' });
  }
};

exports.getAllReportData = async (req, res) => {
  try {
    const [customers] = await promisePool.query('SELECT * FROM customers ORDER BY customerNumber DESC');
    const [products] = await promisePool.query('SELECT * FROM products ORDER BY productCode DESC');

    const [paymentMethods] = await promisePool.query(
      `SELECT paymentMethod, COUNT(*) AS count, SUM(totalAmountPaid) AS total
       FROM sales GROUP BY paymentMethod`
    );

    const [monthlyRevenue] = await promisePool.query(
      `SELECT YEAR(salesDate) AS year, MONTH(salesDate) AS month,
              SUM(totalAmountPaid) AS total, COUNT(*) AS count
       FROM sales GROUP BY YEAR(salesDate), MONTH(salesDate) ORDER BY year DESC, month DESC`
    );

    res.json({ customers, products, paymentMethods, monthlyRevenue });
  } catch (err) {
    console.error('Report data error:', err);
    res.status(500).json({ message: 'Error fetching report data.' });
  }
};
