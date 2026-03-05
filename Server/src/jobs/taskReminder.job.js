const cron         = require('node-cron');
const { Op }       = require('sequelize');
const Task         = require('../models/task');
const User         = require('../models/user');
const emailService = require('../service/emailservice');
require('dotenv').config();

const REMINDER_HOURS = Number(process.env.REMINDER_HOURS_BEFORE) || 24;

async function sendTaskReminders() {
  try {
    const now       = new Date();
    const windowEnd = new Date(now);
    windowEnd.setHours(windowEnd.getHours() + REMINDER_HOURS);

    const todayStr  = now.toISOString().split('T')[0];
    const windowStr = windowEnd.toISOString().split('T')[0];

    // ── Debug logs ──
    console.log('[Cron] Hora actual:', now.toLocaleString());
    console.log('[Cron] Buscando tareas entre:', todayStr, 'y', windowStr);
    console.log('[Cron] REMINDER_HOURS:', REMINDER_HOURS);
    // ────────────────

    const tasks = await Task.findAll({
      where: {
        status:        'pending',
        reminder_sent: false,
        due_date: {
          [Op.between]: [todayStr, windowStr],
        },
      },
    });

    console.log('[Cron] Tareas encontradas:', tasks.length);
    tasks.forEach(t => console.log(`  - "${t.title}" | due_date: ${t.due_date} | reminder_sent: ${t.reminder_sent}`));

    if (tasks.length === 0) {
      console.log(`[Cron] ${new Date().toLocaleString()} — No hay tareas para recordar.`);
      return;
    }

    console.log(`[Cron] ${new Date().toLocaleString()} — Enviando ${tasks.length} recordatorio(s)...`);

    for (const task of tasks) {
      try {
        const user = await User.findByPk(task.user_id);
        if (!user) continue;

        await emailService.sendTaskReminderEmail(user.email, user.name, task);
        await task.update({ reminder_sent: true });

        console.log(`  ✅ Recordatorio enviado: "${task.title}" → ${user.email}`);
      } catch (err) {
        console.error(`  ❌ Error enviando recordatorio para tarea ${task.id}:`, err.message);
      }
    }
  } catch (error) {
    console.error('[Cron] Error en sendTaskReminders:', error);
  }
}

function startReminderJob() {
  cron.schedule('0 * * * *', sendTaskReminders, {
    timezone: 'America/Mexico_City',
  });

  console.log(`✅  Cron job iniciado — recordatorios cada hora (ventana: ${REMINDER_HOURS}h antes del vencimiento)`);

  sendTaskReminders();
}

module.exports = { startReminderJob };