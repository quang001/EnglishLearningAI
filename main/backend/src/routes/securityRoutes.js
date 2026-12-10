import { Router } from 'express';
import { createBlockedIp, getBlockedIps, getSecurityAlerts } from '../controllers/securityController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));
router.get('/alerts', getSecurityAlerts);
router.get('/blocked-ips', getBlockedIps);
router.post('/blocked-ips', createBlockedIp);

export default router;
