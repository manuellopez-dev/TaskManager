const { Op }  = require('sequelize');
const Task    = require('../models/task');

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/tasks
// Filtros: status, priority, category, search
// Paginación: page (default 1), limit (default 20)
// ─────────────────────────────────────────────────────────────────────────────
exports.getTasks = async (req, res) => {
  try {
    const { status, priority, category, search, page = 1, limit = 20 } = req.query;

    const where = { user_id: req.user.id };

    if (status)   where.status   = status;
    if (priority) where.priority = priority;
    if (category) where.category = category;
    if (search)   where.title    = { [Op.like]: `%${search}%` };

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows: tasks } = await Task.findAndCountAll({
      where,
      order: [
        ['priority', 'DESC'], // high > medium > low
        ['status',   'ASC'],  // pending antes que completed
        ['created_at', 'DESC'],
      ],
      limit:  Number(limit),
      offset,
    });

    return res.json({
      tasks,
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
    console.error('Error en getTasks:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/tasks
// ─────────────────────────────────────────────────────────────────────────────
exports.createTask = async (req, res) => {
  try {
    const { title, description, category, due_date, priority } = req.body;

    const task = await Task.create({
      title,
      description: description || null,
      category:    category    || null,
      due_date:    due_date    || null,
      priority:    priority    || 'medium',
      user_id:     req.user.id,
    });

    return res.status(201).json(task);
  } catch (error) {
    console.error('Error en createTask:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/tasks/:id
// ─────────────────────────────────────────────────────────────────────────────
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });

    if (!task) {
      return res.status(404).json({ message: 'Tarea no encontrada.' });
    }

    if (req.body.due_date && req.body.due_date !== task.due_date) {
      req.body.reminder_sent = false;
    }

    await task.update(req.body);

    return res.json(task);
  } catch (error) {
    console.error('Error en updateTask:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/tasks/:id  — Soft delete
// No elimina el registro, solo pone deleted_at = ahora
// ─────────────────────────────────────────────────────────────────────────────
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });

    if (!task) {
      return res.status(404).json({ message: 'Tarea no encontrada.' });
    }

    // Con paranoid:true en el modelo, destroy() hace soft delete automáticamente
    await task.destroy();

    return res.json({ message: 'Tarea eliminada correctamente.' });
  } catch (error) {
    console.error('Error en deleteTask:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/tasks/metrics
// Métricas de rendimiento del usuario
// ─────────────────────────────────────────────────────────────────────────────
exports.getMetrics = async (req, res) => {
  try {
    const userId = req.user.id;

    // Inicio del mes actual
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [total, pending, completed, completedThisMonth, overdue] = await Promise.all([
      // Total activas
      Task.count({ where: { user_id: userId } }),

      // Pendientes
      Task.count({ where: { user_id: userId, status: 'pending' } }),

      // Completadas total
      Task.count({ where: { user_id: userId, status: 'completed' } }),

      // Completadas este mes
      Task.count({
        where: {
          user_id:    userId,
          status:     'completed',
          updated_at: { [Op.gte]: startOfMonth },
        }
      }),

      // Vencidas (pendientes con due_date pasada)
      Task.count({
        where: {
          user_id:  userId,
          status:   'pending',
          due_date: { [Op.lt]: new Date().toISOString().split('T')[0] },
        }
      }),
    ]);

    return res.json({
      total,
      pending,
      completed,
      completedThisMonth,
      overdue,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    });
  } catch (error) {
    console.error('Error en getMetrics:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};