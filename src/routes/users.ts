import express from 'express';
import { getUserData } from '../controllers/userController';
import { updateUsage } from '../controllers/dataController';
import { verifyUser } from '../middleware/auth';

const router = express.Router();

router.get('/:userId/data', verifyUser, getUserData);
router.post('/:userId/usage', verifyUser, updateUsage);

export default router;
