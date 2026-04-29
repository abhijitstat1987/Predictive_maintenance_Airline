import { Router } from 'express';
import {
  getParts,
  getRequiredParts,
  getInventoryCategories,
  getSuppliers,
  getProcurementOrders,
  getShipments,
  getWarehouses,
  getCriticalStock,
  updateShipmentProgress,
} from '../controllers/partsController';

const router = Router();

router.get('/parts', getParts);
router.get('/parts/required/:alertId', getRequiredParts);
router.get('/inventory', getInventoryCategories);
router.get('/suppliers', getSuppliers);
router.get('/procurement', getProcurementOrders);
router.get('/shipments', getShipments);
router.get('/warehouses', getWarehouses);
router.get('/critical-stock', getCriticalStock);
router.put('/shipments/:trackingId/progress', updateShipmentProgress);

export default router;
