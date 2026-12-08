import { Router } from 'express';
import { notImplemented } from '../../shared/not-implemented.js';

const router = Router();

router.route('/').get(notImplemented).post(notImplemented);
router.get('/mine', notImplemented);
router.route('/:jobPostId').get(notImplemented).patch(notImplemented).delete(notImplemented);

export default router;
