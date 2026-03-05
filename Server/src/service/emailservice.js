const transporter = require('../config/mailer');
require('dotenv').config();

const FRONTEND_URL = process.env.FRONTEND_URL;
const MAIL_FROM    = process.env.EMAIL_USER;

// ─────────────────────────────────────────────────────────────────────────────
// Plantilla base
// ─────────────────────────────────────────────────────────────────────────────
function baseTemplate({ title, previewText, bodyHtml }) {
  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8"/>
      <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
      <title>${title}</title>
    </head>
    <body style="margin:0;padding:0;background:#fafafa;font-family:'Helvetica Neue',Arial,sans-serif;-webkit-font-smoothing:antialiased;">

      <span style="display:none;max-height:0;overflow:hidden;font-size:1px;">${previewText}</span>

      <table width="100%" cellpadding="0" cellspacing="0" style="background:#fafafa;padding:48px 16px;">
        <tr>
          <td align="center">
            <table width="520" cellpadding="0" cellspacing="0"
              style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e8e8e8;">

              <!-- Header -->
              <tr>
                <td style="background:#1a1a2e;padding:28px 40px;">
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td>
                        <span style="font-size:18px;color:#ffffff;font-weight:600;letter-spacing:0.02em;">
                          📋 TaskManager
                        </span>
                      </td>
                      <td align="right">
                        <span style="font-size:11px;color:rgba(255,255,255,0.35);font-weight:300;letter-spacing:0.05em;">
                          GESTOR DE TAREAS
                        </span>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Body -->
              <tr>
                <td style="padding:40px 40px 32px;">
                  ${bodyHtml}
                </td>
              </tr>

              <!-- Divider -->
              <tr>
                <td style="padding:0 40px;">
                  <div style="height:1px;background:#f0f0f0;"></div>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="padding:24px 40px;text-align:center;">
                  <p style="margin:0 0 4px;color:#aaaaaa;font-size:12px;line-height:1.6;">
                    Este correo fue enviado automáticamente · No respondas este mensaje
                  </p>
                  <p style="margin:0;color:#cccccc;font-size:11px;">
                    © 2026 TaskManager — Proyecto de portafolio
                  </p>
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>

    </body>
    </html>
  `;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Verificación de cuenta
// ─────────────────────────────────────────────────────────────────────────────
async function sendVerificationEmail(email, username, token) {
  const link = `${FRONTEND_URL}/auth/verify-account?token=${token}`;

  const html = baseTemplate({
    title:       'Verifica tu cuenta — TaskManager',
    previewText: `Hola ${username}, confirma tu correo para activar tu cuenta`,
    bodyHtml: `
      <!-- Icono -->
      <div style="width:56px;height:56px;border-radius:14px;background:#f0f4ff;
                  display:inline-flex;align-items:center;justify-content:center;
                  margin:0 0 24px;font-size:26px;">
        ✉️
      </div>

      <h1 style="margin:0 0 8px;font-size:24px;font-weight:600;
                 color:#111111;line-height:1.2;">
        Hola, ${username}
      </h1>
      <p style="margin:0 0 28px;font-size:15px;color:#666666;line-height:1.7;">
        Gracias por registrarte en <strong style="color:#111111;">TaskManager</strong>.
        Para activar tu cuenta y comenzar a organizar tus tareas académicas,
        confirma tu correo haciendo clic en el botón de abajo.
      </p>

      <!-- CTA -->
      <div style="text-align:center;margin:0 0 28px;">
        <a href="${link}"
           style="display:inline-block;background:#1a1a2e;color:#ffffff;
                  text-decoration:none;padding:14px 40px;border-radius:10px;
                  font-size:15px;font-weight:500;letter-spacing:0.02em;">
          Verificar mi cuenta
        </a>
      </div>

      <!-- Info expiración -->
      <div style="background:#fafafa;border:1px solid #eeeeee;border-radius:10px;
                  padding:16px 20px;margin:0 0 24px;">
        <p style="margin:0;font-size:13px;color:#999999;line-height:1.6;">
          ⏱ Este enlace expira en
          <strong style="color:#555555;">
            ${Math.round((process.env.VERIFICATION_TOKEN_EXPIRES_MIN || 1440) / 60)} horas
          </strong>.
          Si no creaste esta cuenta, puedes ignorar este mensaje sin problema.
        </p>
      </div>

      <!-- Enlace plano -->
      <p style="margin:0;font-size:12px;color:#bbbbbb;line-height:1.7;">
        Si el botón no funciona, copia y pega este enlace en tu navegador:<br/>
        <a href="${link}" style="color:#1a1a2e;word-break:break-all;font-size:11px;">${link}</a>
      </p>
    `,
  });

  await transporter.sendMail({
    from:    MAIL_FROM,
    to:      email,
    subject: 'Verifica tu cuenta — TaskManager',
    html,
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Recuperación de contraseña
// ─────────────────────────────────────────────────────────────────────────────
async function sendPasswordResetEmail(email, username, token) {
  const link = `${FRONTEND_URL}/auth/reset-password?token=${token}`;

  const html = baseTemplate({
    title:       'Restablecer contraseña — TaskManager',
    previewText: `${username}, recibimos una solicitud para cambiar tu contraseña`,
    bodyHtml: `
      <div style="width:56px;height:56px;border-radius:14px;background:#fff5f5;
                  display:inline-flex;align-items:center;justify-content:center;
                  margin:0 0 24px;font-size:26px;">
        🔑
      </div>

      <h1 style="margin:0 0 8px;font-size:24px;font-weight:600;
                 color:#111111;line-height:1.2;">
        Restablecer contraseña
      </h1>
      <p style="margin:0 0 28px;font-size:15px;color:#666666;line-height:1.7;">
        Hola <strong style="color:#111111;">${username}</strong>, recibimos una solicitud
        para restablecer la contraseña de tu cuenta en
        <strong style="color:#111111;">TaskManager</strong>.
        Si fuiste tú, haz clic en el botón de abajo.
      </p>

      <!-- CTA -->
      <div style="text-align:center;margin:0 0 28px;">
        <a href="${link}"
           style="display:inline-block;background:#1a1a2e;color:#ffffff;
                  text-decoration:none;padding:14px 40px;border-radius:10px;
                  font-size:15px;font-weight:500;letter-spacing:0.02em;">
          Cambiar contraseña
        </a>
      </div>

      <!-- Aviso seguridad -->
      <div style="background:#fff8f8;border:1px solid #fde8e8;border-left:3px solid #c1121f;
                  border-radius:10px;padding:16px 20px;margin:0 0 24px;">
        <p style="margin:0;font-size:13px;color:#999999;line-height:1.6;">
          ⚠️ Este enlace expira en
          <strong style="color:#c1121f;">
            ${process.env.RESET_TOKEN_EXPIRES_MIN || 30} minutos
          </strong>.
          Si no solicitaste este cambio, ignora este mensaje —
          tu contraseña actual seguirá siendo la misma.
        </p>
      </div>

      <p style="margin:0;font-size:12px;color:#bbbbbb;line-height:1.7;">
        Si el botón no funciona, copia y pega este enlace:<br/>
        <a href="${link}" style="color:#1a1a2e;word-break:break-all;font-size:11px;">${link}</a>
      </p>
    `,
  });

  await transporter.sendMail({
    from:    MAIL_FROM,
    to:      email,
    subject: '🔑 Restablecer contraseña — TaskManager',
    html,
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Recordatorio de tarea por vencer
// ─────────────────────────────────────────────────────────────────────────────
async function sendTaskReminderEmail(email, username, task) {
  const dueDate   = new Date(task.due_date);
  const formatted = dueDate.toLocaleDateString('es-MX', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  const html = baseTemplate({
    title:       `Recordatorio: ${task.title} — TaskManager`,
    previewText: `Tu tarea "${task.title}" vence pronto`,
    bodyHtml: `
      <div style="width:56px;height:56px;border-radius:14px;background:#fff8f0;
                  display:inline-flex;align-items:center;justify-content:center;
                  margin:0 0 24px;font-size:26px;">
        ⏰
      </div>

      <h1 style="margin:0 0 8px;font-size:24px;font-weight:600;
                 color:#111111;line-height:1.2;">
        Tienes una tarea próxima
      </h1>
      <p style="margin:0 0 28px;font-size:15px;color:#666666;line-height:1.7;">
        Hola <strong style="color:#111111;">${username}</strong>, te recordamos
        que tienes una tarea pendiente que vence pronto. ¡No te quedes sin tiempo!
      </p>

      <!-- Card tarea -->
      <div style="border:1px solid #e8e8e8;border-left:3px solid #b5640a;
                  border-radius:10px;padding:20px 24px;margin:0 0 28px;background:#ffffff;">
        <p style="margin:0 0 10px;font-size:17px;font-weight:600;color:#111111;line-height:1.3;">
          ${task.title}
        </p>
        ${task.description
          ? `<p style="margin:0 0 14px;font-size:13px;color:#999999;line-height:1.6;">
               ${task.description}
             </p>`
          : ''}
        <table cellpadding="0" cellspacing="0">
          <tr>
            <td style="padding-right:24px;vertical-align:top;">
              <p style="margin:0 0 2px;font-size:11px;color:#aaaaaa;text-transform:uppercase;letter-spacing:0.05em;">
                Fecha límite
              </p>
              <p style="margin:0;font-size:13px;font-weight:500;color:#111111;">
                📅 ${formatted}
              </p>
            </td>
            ${task.category ? `
            <td style="vertical-align:top;">
              <p style="margin:0 0 2px;font-size:11px;color:#aaaaaa;text-transform:uppercase;letter-spacing:0.05em;">
                Categoría
              </p>
              <p style="margin:0;font-size:13px;font-weight:500;color:#111111;">
                🏷️ ${task.category}
              </p>
            </td>` : ''}
          </tr>
        </table>
      </div>

      <!-- CTA -->
      <div style="text-align:center;margin:0 0 24px;">
        <a href="${FRONTEND_URL}/tasks"
           style="display:inline-block;background:#1a1a2e;color:#ffffff;
                  text-decoration:none;padding:14px 40px;border-radius:10px;
                  font-size:15px;font-weight:500;letter-spacing:0.02em;">
          Ver mis tareas
        </a>
      </div>

      <p style="margin:0;font-size:12px;color:#bbbbbb;text-align:center;line-height:1.6;">
        Este recordatorio se envió porque la tarea vence en menos de
        ${process.env.REMINDER_HOURS_BEFORE || 24} horas.
      </p>
    `,
  });

  await transporter.sendMail({
    from:    MAIL_FROM,
    to:      email,
    subject: `⏰ "${task.title}" vence pronto — TaskManager`,
    html,
  });
}

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendTaskReminderEmail,
};