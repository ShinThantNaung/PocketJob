import { Router } from 'express';
import { notImplemented } from '../../shared/not-implemented.js';

const router = Router();

router.get('/', notImplemented);
router.get('/unread-count', notImplemented);
router.patch('/read-all', notImplemented);
router.patch('/:notificationId/read', notImplemented);

export default router;
