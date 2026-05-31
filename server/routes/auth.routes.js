const express = require('express');
const router = express.Router();
const { register, login, logout, profile } = require('../controllers/authcontrollers');
const authMiddleware = require('../middleware/auth.middlewear');

 router.post('/register',register)
  router.post('/login',login)
router.post('/logout',logout)
router.get('/me', authMiddleware, profile)

module.exports = router;