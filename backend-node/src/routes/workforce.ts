import { Router } from 'express';
import {
  getEngineers,
  getAssignedEngineers,
  getWorkforceSummary,
  getWorkOrders,
  getWorkOrderDetail,
  updateTroubleshootingStep,
} from '../controllers/workforceController';

const router = Router();

router.get('/engineers', getEngineers);
router.get('/engineers/summary', getWorkforceSummary);
router.get('/engineers/assigned/:workOrderId', getAssignedEngineers);
router.get('/work-orders', getWorkOrders);
router.get('/work-orders/:id', getWorkOrderDetail);
router.put('/troubleshooting/:stepId/status', updateTroubleshootingStep);

export default router;
