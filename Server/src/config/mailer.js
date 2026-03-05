const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  // Si tu SMTP usa TLS en puerto 465 pon secure: true, para 587/2525 déjalo en false
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Verifica la conexión al arrancar (solo muestra log, no rompe el servidor)
transporter.verify((error) => {
  if (error) {
    console.error('Nodemailer — error de conexión SMTP:', error.message);
  } else {
    console.log('Nodemailer — conexión SMTP lista');
  }
});

module.exports = transporter;
