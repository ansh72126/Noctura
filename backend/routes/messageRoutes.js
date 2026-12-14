import express from 'express';
import { protectRoute } from '../middleware/protectRoute.js';
import { createOrGet, inbox, history, markRead, eligible } from '../controllers/messageController.js';

const router = express.Router();
router.get('/eligible', protectRoute, eligible);
router.get('/conversations', protectRoute, inbox);
router.post('/conversations', protectRoute, createOrGet);
router.get('/conversations/:id', protectRoute, history);
router.post('/conversations/:id/read', protectRoute, markRead);
export default router;
