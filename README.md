# TaskManager 📋

Plataforma integral de productividad personal desarrollada como proyecto de portafolio full-stack.

![Angular](https://img.shields.io/badge/Angular-16-DD0031?style=flat&logo=angular)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat&logo=node.js)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat&logo=mysql)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?style=flat&logo=jsonwebtokens)

---

## Módulos

| Módulo | Descripción |
|--------|-------------|
| 🏠 **Dashboard** | Métricas globales — tareas pendientes, balance financiero y últimas notas |
| ✅ **Tareas** | CRUD con prioridad, filtros, paginación y recordatorios automáticos por email |
| 📝 **Notas** | Notas con etiquetas, búsqueda de texto y ordenamiento |
| 💰 **Finanzas** | Registro de ingresos/gastos con resumen mensual y top categorías |
| 🔐 **Auth** | Registro, verificación por email, login JWT, recuperación de contraseña |

---

## Stack

**Frontend**
- Angular 16 con lazy loading en todos los módulos
- Angular Material para componentes UI
- Tipografía DM Sans + DM Serif Display
- Diseño responsive — sidebar en desktop, bottom nav en mobile
- Modo oscuro persistente

**Backend**
- Node.js + Express organizado por capas (config, models, controllers, services, middlewares)
- Sequelize ORM con soft delete (paranoid) en todos los modelos
- JWT + bcrypt para autenticación segura
- Nodemailer con plantillas HTML para correos transaccionales
- node-cron para recordatorios automáticos de tareas

**Base de datos**
- MySQL 8 (filess.io)
- 6 tablas: users, tasks, notes, transactions, verification_tokens, password_reset_tokens
- Índices estratégicos en campos de filtro frecuente

---

## Instalación

### Requisitos
- Node.js v18+
- MySQL 8
- Angular CLI 16 — `npm install -g @angular/cli@16`
- Cuenta Gmail con [App Password](https://myaccount.google.com/apppasswords)

### Backend

```bash
cd server
npm install
cp .env.example .env
# Editar .env con tus credenciales
npm run dev
```

Al arrancar correctamente verás:
```
✅  Base de datos conectada
✅  Servidor corriendo en puerto 3000
✅  Nodemailer — conexión SMTP lista
✅  Cron job iniciado — recordatorios cada hora
```

### Frontend

```bash
cd client
npm install
ng serve
# Abrir http://localhost:4200
```

### Variables de entorno

```env
PORT=3000
DB_HOST=tu_host
DB_PORT=3306
DB_USER=tu_usuario
DB_PASSWORD=tu_contraseña
DB_NAME=task_manager
JWT_SECRET=tu_secreto_jwt
JWT_EXPIRES=1d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu_correo@gmail.com
EMAIL_PASS=xxxx xxxx xxxx xxxx
FRONTEND_URL=http://localhost:4200
VERIFICATION_TOKEN_EXPIRES_MIN=1440
RESET_TOKEN_EXPIRES_MIN=30
REMINDER_HOURS_BEFORE=24
```

---

## Estructura del proyecto

```
taskmanager/
├── server/
│   └── src/
│       ├── Config/          # database.js, mailer.js
│       ├── Controllers/     # auth, task, note, finance, dashboard
│       ├── jobs/            # taskReminder.job.js (cron)
│       ├── middlewares/     # auth, validate
│       ├── Models/          # user, task, note, transaction, tokens
│       ├── Routes/          # auth, task, note, finance, dashboard
│       └── Service/         # email.service.js
└── client/
    └── src/app/
        ├── core/            # guards, interceptors, services
        ├── features/        # auth, dashboard, tasks, notes, finance
        └── shared/          # dark-mode-toggle, bottom-nav
```

---

## Características técnicas destacadas

- **Soft delete** con `paranoid:true` en Sequelize — los registros eliminados no se borran de la BD
- **Paginación** en todos los listados con metadatos (totalPages, hasNextPage, hasPrevPage)
- **Seguridad** — respuestas genéricas en endpoints sensibles para evitar user enumeration
- **Recordatorios** — cron job que corre cada hora y marca `reminder_sent=true` para no repetir
- **Tags en notas** — guardadas como CSV string en BD, parseadas a array en el servicio Angular
- **Responsive** — layout grid en desktop, bottom navigation bar fija en mobile

---

## Licencia

Proyecto de portafolio — uso libre para referencia y aprendizaje.
