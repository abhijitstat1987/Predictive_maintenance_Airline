import { Request, Response } from 'express';
import pool from '../config/database';
import { RowDataPacket } from 'mysql2';

// GET /api/parts - All parts or filtered by work order need
export async function getParts(req: Request, res: Response) {
  try {
    const category = req.query.category as string;
    const inStock = req.query.in_stock as string;

    let query = 'SELECT * FROM parts';
    const conditions: string[] = [];
    const params: any[] = [];

    if (category) {
      conditions.push('category = ?');
      params.push(category);
    }
    if (inStock !== undefined) {
      conditions.push('in_stock = ?');
      params.push(inStock === 'true');
    }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY category, part_number';

    const [parts] = await pool.query<RowDataPacket[]>(query, params);
    res.json({ success: true, data: parts });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// GET /api/parts/required/:alertId - Parts required for a specific alert
export async function getRequiredParts(req: Request, res: Response) {
  try {
    // For the current use case, return parts linked to the hydraulic system alert
    const [parts] = await pool.query<RowDataPacket[]>(`
      SELECT * FROM parts 
      WHERE part_number IN ('HYD-29-5847-A', 'HYD-29-5848-B', 'SL-29-1147')
      ORDER BY FIELD(condition_state, 'damaged', 'replace', 'serviceable', 'new')
    `);
    res.json({ success: true, data: parts });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// GET /api/inventory - Inventory categories summary
export async function getInventoryCategories(req: Request, res: Response) {
  try {
    const [categories] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM inventory_categories ORDER BY category'
    );
    res.json({ success: true, data: categories });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// GET /api/suppliers - All suppliers with their parts
export async function getSuppliers(req: Request, res: Response) {
  try {
    const [suppliers] = await pool.query<RowDataPacket[]>(`
      SELECT s.*, 
        GROUP_CONCAT(p.part_number) as part_numbers,
        GROUP_CONCAT(p.description SEPARATOR '||') as part_descriptions
      FROM suppliers s
      LEFT JOIN supplier_parts sp ON s.id = sp.supplier_id
      LEFT JOIN parts p ON sp.part_id = p.id
      GROUP BY s.id
      ORDER BY s.rating DESC
    `);

    const parsed = suppliers.map((s: any) => ({
      ...s,
      parts: s.part_numbers ? s.part_numbers.split(',') : [],
      partDescriptions: s.part_descriptions ? s.part_descriptions.split('||') : [],
    }));

    res.json({ success: true, data: parsed });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// GET /api/procurement - Procurement orders
export async function getProcurementOrders(req: Request, res: Response) {
  try {
    const [orders] = await pool.query<RowDataPacket[]>(`
      SELECT po.*, p.part_number, p.description as part_description, s.name as supplier_name
      FROM procurement_orders po
      JOIN parts p ON po.part_id = p.id
      JOIN suppliers s ON po.supplier_id = s.id
      ORDER BY FIELD(po.priority, 'urgent', 'high', 'medium', 'low'), po.order_date DESC
    `);
    res.json({ success: true, data: orders });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// GET /api/shipments - Shipment tracking
export async function getShipments(req: Request, res: Response) {
  try {
    const [shipments] = await pool.query<RowDataPacket[]>(`
      SELECT st.*, po.order_id, p.part_number, p.description as part_description
      FROM shipment_tracking st
      JOIN procurement_orders po ON st.procurement_order_id = po.id
      JOIN parts p ON po.part_id = p.id
      ORDER BY st.estimated_arrival ASC
    `);
    res.json({ success: true, data: shipments });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// GET /api/warehouses - Warehouse locations
export async function getWarehouses(req: Request, res: Response) {
  try {
    const [warehouses] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM warehouses ORDER BY distance_miles ASC'
    );
    res.json({ success: true, data: warehouses });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// GET /api/critical-stock - Critical stock alerts
export async function getCriticalStock(req: Request, res: Response) {
  try {
    const [alerts] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM critical_stock_alerts ORDER BY current_stock ASC'
    );
    res.json({ success: true, data: alerts });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// PUT /api/shipments/:trackingId/progress - Update shipment progress (for live simulation)
export async function updateShipmentProgress(req: Request, res: Response) {
  try {
    const { trackingId } = req.params;
    const { progress, current_location, status } = req.body;

    await pool.query(
      'UPDATE shipment_tracking SET progress = ?, current_location = ?, status = ? WHERE tracking_id = ?',
      [progress, current_location, status, trackingId]
    );

    res.json({ success: true, message: 'Shipment updated' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}
