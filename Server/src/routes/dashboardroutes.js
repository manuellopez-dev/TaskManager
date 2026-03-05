const router            = require('express').Router();
const dashboardController = require('../controllers/dashboardcontroller');
const authMiddleware    = require('../middlewares/auth.middleware');

router.use(authMiddleware);

router.get('/summary', dashboardController.getSummary);

module.exports = router;