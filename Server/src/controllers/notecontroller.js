const { Op } = require('sequelize');
const Note   = require('../models/note');

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/notes
// Filtros: search, tag, orderBy (created_at | updated_at)
// Paginación: page, limit
// ─────────────────────────────────────────────────────────────────────────────
exports.getNotes = async (req, res) => {
  try {
    const { search, tag, orderBy = 'created_at', page = 1, limit = 20 } = req.query;

    const where = { user_id: req.user.id };

    if (search) {
      where[Op.or] = [
        { title:   { [Op.like]: `%${search}%` } },
        { content: { [Op.like]: `%${search}%` } },
      ];
    }

    // Filtrar por tag — busca el tag dentro del string de tags
    if (tag) {
      where.tags = { [Op.like]: `%${tag}%` };
    }

    const validOrder = ['created_at', 'updated_at'].includes(orderBy) ? orderBy : 'created_at';
    const offset     = (Number(page) - 1) * Number(limit);

    const { count, rows: notes } = await Note.findAndCountAll({
      where,
      order:  [[validOrder, 'DESC']],
      limit:  Number(limit),
      offset,
    });

    return res.json({
      notes,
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
    console.error('Error en getNotes:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/notes/:id
// ─────────────────────────────────────────────────────────────────────────────
exports.getNoteById = async (req, res) => {
  try {
    const note = await Note.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });

    if (!note) return res.status(404).json({ message: 'Nota no encontrada.' });

    return res.json(note);
  } catch (error) {
    console.error('Error en getNoteById:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/notes
// ─────────────────────────────────────────────────────────────────────────────
exports.createNote = async (req, res) => {
  try {
    const { title, content, tags } = req.body;

    // Normalizar tags: limpiar espacios y unir con coma
    const normalizedTags = tags
      ? tags.map((t) => t.trim().toLowerCase()).filter(Boolean).join(',')
      : null;

    const note = await Note.create({
      title,
      content: content || null,
      tags:    normalizedTags,
      user_id: req.user.id,
    });

    return res.status(201).json({ ...note.toJSON(), tags: tagsToArray(note.tags) });
  } catch (error) {
    console.error('Error en createNote:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/notes/:id
// ─────────────────────────────────────────────────────────────────────────────
exports.updateNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });

    if (!note) return res.status(404).json({ message: 'Nota no encontrada.' });

    const { title, content, tags } = req.body;

    const normalizedTags = tags
      ? tags.map((t) => t.trim().toLowerCase()).filter(Boolean).join(',')
      : note.tags;

    await note.update({ title, content, tags: normalizedTags });

    return res.json({ ...note.toJSON(), tags: tagsToArray(note.tags) });
  } catch (error) {
    console.error('Error en updateNote:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/notes/:id — Soft delete
// ─────────────────────────────────────────────────────────────────────────────
exports.deleteNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });

    if (!note) return res.status(404).json({ message: 'Nota no encontrada.' });

    await note.destroy();

    return res.json({ message: 'Nota eliminada correctamente.' });
  } catch (error) {
    console.error('Error en deleteNote:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/notes/tags
// Devuelve todos los tags únicos del usuario
// ─────────────────────────────────────────────────────────────────────────────
exports.getTags = async (req, res) => {
  try {
    const notes = await Note.findAll({
      where:      { user_id: req.user.id },
      attributes: ['tags'],
    });

    const allTags = notes
      .flatMap(n => tagsToArray(n.tags))
      .filter(Boolean);

    const uniqueTags = [...new Set(allTags)].sort();

    return res.json(uniqueTags);
  } catch (error) {
    console.error('Error en getTags:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Helper
// ─────────────────────────────────────────────────────────────────────────────
function tagsToArray(tags) {
  if (!tags) return [];
  return tags.split(',').map(t => t.trim()).filter(Boolean);
}