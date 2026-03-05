const { Op }      = require('sequelize');
const Task        = require('../models/task');
const Note        = require('../models/note');
const Transaction = require('../models/transaction');

exports.getSummary = async (req, res) => {
  try {
    const userId = req.user.id;
    const today  = new Date().toISOString().split('T')[0];

    // Inicio del mes actual
    const now          = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const endOfMonth   = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

    // ── Tareas ──────────────────────────────────────────────────
    const totalTasks     = await Task.count({ where: { user_id: userId } });
    const pendingTasks   = await Task.count({ where: { user_id: userId, status: 'pending' } });
    const completedTasks = await Task.count({ where: { user_id: userId, status: 'completed' } });
    const overdueTasks   = await Task.count({
      where: { user_id: userId, status: 'pending', due_date: { [Op.lt]: today } }
    });

    // Próximas 5 tareas pendientes con due_date
    const upcomingTasks = await Task.findAll({
      where: {
        user_id:  userId,
        status:   'pending',
        due_date: { [Op.gte]: today }
      },
      order: [['due_date', 'ASC']],
      limit: 5,
    });

    // ── Notas ───────────────────────────────────────────────────
    const totalNotes = await Note.count({ where: { user_id: userId } });

    // Últimas 4 notas
    const recentNotes = await Note.findAll({
      where:  { user_id: userId },
      order:  [['created_at', 'DESC']],
      limit:  4,
      attributes: ['id', 'title', 'content', 'tags', 'created_at'],
    });

    // ── Finanzas ────────────────────────────────────────────────
    const incomeMonth = await Transaction.sum('amount', {
      where: { user_id: userId, type: 'income', date: { [Op.between]: [startOfMonth, endOfMonth] } }
    });

    const expenseMonth = await Transaction.sum('amount', {
      where: { user_id: userId, type: 'expense', date: { [Op.between]: [startOfMonth, endOfMonth] } }
    });

    const income  = Number(incomeMonth  || 0);
    const expense = Number(expenseMonth || 0);

    return res.json({
      tasks: {
        total:     totalTasks,
        pending:   pendingTasks,
        completed: completedTasks,
        overdue:   overdueTasks,
        completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        upcoming:  upcomingTasks,
      },
      notes: {
        total:  totalNotes,
        recent: recentNotes,
      },
      finance: {
        income,
        expense,
        balance: income - expense,
      }
    });
  } catch (error) {
    console.error('Error en dashboard getSummary:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};