import { Router } from 'express';
import { notImplemented } from '../../shared/not-implemented.js';

const router = Router();

router.post('/register', notImplemented);
router.post('/login', notImplemented);
router.post('/logout', notImplemented);
router.get('/session', notImplemented);
router.post('/password/forgot', notImplemented);
router.post('/password/reset', notImplemented);
router.post('/password/change', notImplemented);

export default router;
