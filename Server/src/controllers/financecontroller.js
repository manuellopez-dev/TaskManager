const { Op }        = require('sequelize');
const Transaction   = require('../models/transaction');
const sequelize     = require('../config/database');

// Categorías predefinidas
const INCOME_CATEGORIES  = ['Salario', 'Freelance', 'Beca', 'Inversiones', 'Regalo', 'Otro ingreso'];
const EXPENSE_CATEGORIES = ['Comida', 'Transporte', 'Salud', 'Educación', 'Entretenimiento', 'Ropa', 'Servicios', 'Renta', 'Otro gasto'];

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/finance/categories
// ─────────────────────────────────────────────────────────────────────────────
exports.getCategories = (req, res) => {
  return res.json({ income: INCOME_CATEGORIES, expense: EXPENSE_CATEGORIES });
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/finance/transactions
// Filtros: type, category, dateFrom, dateTo, page, limit
// ─────────────────────────────────────────────────────────────────────────────
exports.getTransactions = async (req, res) => {
  try {
    const { type, category, dateFrom, dateTo, page = 1, limit = 20 } = req.query;

    const where = { user_id: req.user.id };

    if (type)     where.type     = type;
    if (category) where.category = category;

    if (dateFrom || dateTo) {
      where.date = {};
      if (dateFrom) where.date[Op.gte] = dateFrom;
      if (dateTo)   where.date[Op.lte] = dateTo;
    }

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows: transactions } = await Transaction.findAndCountAll({
      where,
      order:  [['date', 'DESC'], ['created_at', 'DESC']],
      limit:  Number(limit),
      offset,
    });

    return res.json({
      transactions,
      pagination: {
        total:       count,
        page:        Number(page),
        limit:       Number(limit),
        totalPages:  Math.ceil(count / Number(limit)),
        hasNextPage: Number(page) < Math.ceil(count / Number(limit)),
        hasPrevPage: Number(page) > 1,
      }
    });
  } catch (error) {
    console.error('Error en getTransactions:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/finance/transactions
// ─────────────────────────────────────────────────────────────────────────────
exports.createTransaction = async (req, res) => {
  try {
    const { type, amount, category, description, date } = req.body;

    const transaction = await Transaction.create({
      type,
      amount,
      category,
      description: description || null,
      date,
      user_id: req.user.id,
    });

    return res.status(201).json(transaction);
  } catch (error) {
    console.error('Error en createTransaction:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/finance/transactions/:id
// ─────────────────────────────────────────────────────────────────────────────
exports.updateTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });

    if (!transaction) return res.status(404).json({ message: 'Transacción no encontrada.' });

    await transaction.update(req.body);
    return res.json(transaction);
  } catch (error) {
    console.error('Error en updateTransaction:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/finance/transactions/:id — Soft delete
// ─────────────────────────────────────────────────────────────────────────────
exports.deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });

    if (!transaction) return res.status(404).json({ message: 'Transacción no encontrada.' });

    await transaction.destroy();
    return res.json({ message: 'Transacción eliminada correctamente.' });
  } catch (error) {
    console.error('Error en deleteTransaction:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/finance/summary
// Resumen financiero del mes actual y balance general
// ─────────────────────────────────────────────────────────────────────────────
exports.getSummary = async (req, res) => {
  try {
    const userId = req.user.id;

    // Rango del mes actual
    const now   = new Date();
    const from  = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const to    = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

    // Ingresos del mes
    const incomeMonth = await Transaction.sum('amount', {
      where: { user_id: userId, type: 'income', date: { [Op.between]: [from, to] } }
    });

    // Gastos del mes
    const expenseMonth = await Transaction.sum('amount', {
      where: { user_id: userId, type: 'expense', date: { [Op.between]: [from, to] } }
    });

    // Balance total histórico
    const totalIncome = await Transaction.sum('amount', {
      where: { user_id: userId, type: 'income' }
    });

    const totalExpense = await Transaction.sum('amount', {
      where: { user_id: userId, type: 'expense' }
    });

    // Top categorías de gastos del mes
    const topCategories = await Transaction.findAll({
      where:      { user_id: userId, type: 'expense', date: { [Op.between]: [from, to] } },
      attributes: ['category', [sequelize.fn('SUM', sequelize.col('amount')), 'total']],
      group:      ['category'],
      order:      [[sequelize.fn('SUM', sequelize.col('amount')), 'DESC']],
      limit:      5,
      raw:        true,
    });

    const income  = Number(incomeMonth  || 0);
    const expense = Number(expenseMonth || 0);
    const tIncome  = Number(totalIncome  || 0);
    const tExpense = Number(totalExpense || 0);

    return res.json({
      currentMonth: {
        income,
        expense,
        balance: income - expense,
        from,
        to,
      },
      allTime: {
        income:  tIncome,
        expense: tExpense,
        balance: tIncome - tExpense,
      },
      topCategories,
    });
  } catch (error) {
    console.error('Error en getSummary:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};