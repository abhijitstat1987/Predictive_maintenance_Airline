import { Router } from 'express';
import {
  getWorkflow,
  getAgentActivity,
  advanceWorkflow,
  getActivityLog,
  getDashboard,
} from '../controllers/workflowController';

const router = Router();

router.get('/dashboard', getDashboard);
router.get('/activity-log', getActivityLog);
router.get('/:workOrderId', getWorkflow);
router.get('/:workOrderId/agents', getAgentActivity);
router.put('/:workOrderId/advance', advanceWorkflow);

export default router;
