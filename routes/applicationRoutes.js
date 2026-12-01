import express from 'express';
import {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
} from '../controllers/applicationController.js';
import { protect } from '../middleware/authMiddleware.js';
import {
  validateApplicationInput,
  validateObjectId,
} from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getApplications)
  .post(validateApplicationInput, createApplication);

router
  .route('/:id')
  .get(validateObjectId, getApplicationById)
  .put(validateObjectId, validateApplicationInput, updateApplication)
  .delete(validateObjectId, deleteApplication);

export default router;
