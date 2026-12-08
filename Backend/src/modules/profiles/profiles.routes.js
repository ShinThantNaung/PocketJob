import { Router } from 'express';
import { notImplemented } from '../../shared/not-implemented.js';

const router = Router();

router.route('/me').get(notImplemented).patch(notImplemented);
router.route('/me/cv').get(notImplemented).put(notImplemented).delete(notImplemented);
router.get('/:userId', notImplemented);

export default router;
