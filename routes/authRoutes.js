import express from 'express';
import { signup, login, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import {
  validateSignupInput,
  validateLoginInput,
} from '../middleware/validateMiddleware.js';

const router = express.Router();

router.post('/signup', validateSignupInput, signup);
router.post('/login', validateLoginInput, login);
router.get('/me', protect, getMe);

export default router;
