const express   = require('express');
const cors      = require('cors');
require('dotenv').config();

const sequelize = require('./src/config/database');
require('./src/models/index'); // carga modelos y asociaciones

const authRoutes = require('./src/routes/authroutes');
const taskRoutes = require('./src/routes/taskroutes');
const noteRoutes = require('./src/routes/noteroutes');
const financeRoutes = require('./src/routes/financeroutes');
const dashboardRoutes = require('./src/routes/dashboardroutes');

const { startReminderJob } = require('./src/jobs/taskReminder.job');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth',  authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexión a la base de datos exitosa');

    await sequelize.sync({ alter: false });
    console.log('✅ Tablas sincronizadas');

    app.listen(process.env.PORT, () => {
      console.log(`✅ Servidor corriendo en puerto ${process.env.PORT}`);
    });

    startReminderJob();

  } catch (error) {
    console.error('❌ Error al iniciar servidor:', error);
  }
};

startServer();