import { Router } from 'express';
import { getAlerts, getAlertDetail, getAlertStats, getSensorReadings } from '../controllers/alertsController';

const router = Router();

router.get('/', getAlerts);
router.get('/stats', getAlertStats);
router.get('/:aircraftId', getAlertDetail);
router.get('/:aircraftId/sensors', getSensorReadings);

export default router;
