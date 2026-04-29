import { Request, Response } from 'express';
import pool from '../config/database';
import { RowDataPacket } from 'mysql2';

// GET /api/engineers - All engineers
export async function getEngineers(req: Request, res: Response) {
  try {
    const status = req.query.status as string;
    let query = 'SELECT * FROM engineers';
    const params: string[] = [];

    if (status) {
      query += ' WHERE status = ?';
      params.push(status);
    }
    query += ' ORDER BY FIELD(status, "assigned", "available", "busy", "off-duty"), name';

    const [engineers] = await pool.query<RowDataPacket[]>(query, params);

    // Parse certifications JSON
    const parsed = engineers.map((eng: any) => ({
      ...eng,
      certifications: typeof eng.certifications === 'string' ? JSON.parse(eng.certifications) : eng.certifications,
    }));

    res.json({ success: true, data: parsed });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// GET /api/engineers/assigned/:workOrderId - Engineers assigned to a work order
export async function getAssignedEngineers(req: Request, res: Response) {
  try {
    const { workOrderId } = req.params;
    const [engineers] = await pool.query<RowDataPacket[]>(`
      SELECT e.*, woe.assigned_at
      FROM engineers e
      JOIN work_order_engineers woe ON e.id = woe.engineer_id
      JOIN work_orders wo ON woe.work_order_id = wo.id
      WHERE wo.id = ?
      ORDER BY e.name
    `, [workOrderId]);

    const parsed = engineers.map((eng: any) => ({
      ...eng,
      certifications: typeof eng.certifications === 'string' ? JSON.parse(eng.certifications) : eng.certifications,
    }));

    res.json({ success: true, data: parsed });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// GET /api/engineers/summary - Workforce summary stats
export async function getWorkforceSummary(req: Request, res: Response) {
  try {
    const [counts] = await pool.query<RowDataPacket[]>(`
      SELECT 
        COUNT(*) as total,
        SUM(status = 'assigned') as assigned,
        SUM(status = 'available') as available,
        SUM(status = 'busy') as busy,
        SUM(status = 'off-duty') as off_duty
      FROM engineers
    `);
    res.json({ success: true, data: counts[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// GET /api/work-orders - All work orders
export async function getWorkOrders(req: Request, res: Response) {
  try {
    const [orders] = await pool.query<RowDataPacket[]>(`
      SELECT wo.*, a.aircraft_type, pa.prediction, pa.alert_type
      FROM work_orders wo
      JOIN aircraft a ON wo.aircraft_id = a.aircraft_id
      LEFT JOIN predictive_alerts pa ON wo.alert_id = pa.id
      ORDER BY FIELD(wo.priority, 'urgent', 'high', 'medium', 'low'), wo.created_at DESC
    `);
    res.json({ success: true, data: orders });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// GET /api/work-orders/:id - Single work order with full detail
export async function getWorkOrderDetail(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const [order] = await pool.query<RowDataPacket[]>(`
      SELECT wo.*, a.aircraft_type, pa.prediction, pa.alert_type, pa.probability
      FROM work_orders wo
      JOIN aircraft a ON wo.aircraft_id = a.aircraft_id
      LEFT JOIN predictive_alerts pa ON wo.alert_id = pa.id
      WHERE wo.id = ?
    `, [id]);

    if (!order.length) {
      return res.status(404).json({ success: false, error: 'Work order not found' });
    }

    // Get troubleshooting steps
    const [steps] = await pool.query<RowDataPacket[]>(`
      SELECT * FROM troubleshooting_steps WHERE work_order_id = ? ORDER BY step_number
    `, [id]);

    // Get assigned engineers
    const [engineers] = await pool.query<RowDataPacket[]>(`
      SELECT e.* FROM engineers e
      JOIN work_order_engineers woe ON e.id = woe.engineer_id
      WHERE woe.work_order_id = ?
    `, [id]);

    const parsedEngineers = engineers.map((eng: any) => ({
      ...eng,
      certifications: typeof eng.certifications === 'string' ? JSON.parse(eng.certifications) : eng.certifications,
    }));

    res.json({
      success: true,
      data: {
        workOrder: order[0],
        troubleshootingSteps: steps,
        assignedEngineers: parsedEngineers,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// PUT /api/troubleshooting/:stepId/status - Update step status
export async function updateTroubleshootingStep(req: Request, res: Response) {
  try {
    const { stepId } = req.params;
    const { status } = req.body;

    const completedAt = status === 'completed' ? new Date() : null;
    await pool.query(
      'UPDATE troubleshooting_steps SET status = ?, completed_at = ? WHERE id = ?',
      [status, completedAt, stepId]
    );

    // Log the activity
    await pool.query(
      `INSERT INTO activity_log (entity_type, entity_id, action, details, performed_by) VALUES ('troubleshooting', ?, 'status_update', ?, 'System')`,
      [stepId, `Step status updated to ${status}`]
    );

    res.json({ success: true, message: 'Step updated' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}
