import { Request, Response } from 'express';
import pool from '../config/database';
import { RowDataPacket } from 'mysql2';

// GET /api/workflow/:workOrderId - Full workflow for a work order
export async function getWorkflow(req: Request, res: Response) {
  try {
    const { workOrderId } = req.params;

    const [stages] = await pool.query<RowDataPacket[]>(`
      SELECT * FROM workflow_stages WHERE work_order_id = ? ORDER BY stage_order
    `, [workOrderId]);

    // Calculate progress
    const completed = stages.filter((s: any) => s.status === 'completed').length;
    const total = stages.length;
    const activeStage = stages.find((s: any) => s.status === 'active');

    res.json({
      success: true,
      data: {
        stages,
        progress: {
          completed,
          total,
          percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
          currentPhase: activeStage?.stage_name || 'Unknown',
        },
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// GET /api/workflow/:workOrderId/agents - Agent activity for a work order
export async function getAgentActivity(req: Request, res: Response) {
  try {
    const { workOrderId } = req.params;

    const [agents] = await pool.query<RowDataPacket[]>(`
      SELECT * FROM agent_activity WHERE work_order_id = ? ORDER BY 
      FIELD(status, 'processing', 'completed', 'idle', 'error')
    `, [workOrderId]);

    const parsed = agents.map((a: any) => ({
      ...a,
      tasks: typeof a.tasks === 'string' ? JSON.parse(a.tasks) : a.tasks,
      outputs: typeof a.outputs === 'string' ? JSON.parse(a.outputs) : a.outputs,
    }));

    res.json({ success: true, data: parsed });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// PUT /api/workflow/:workOrderId/advance - Advance workflow to next stage
export async function advanceWorkflow(req: Request, res: Response) {
  try {
    const { workOrderId } = req.params;

    // Find current active stage
    const [activeStages] = await pool.query<RowDataPacket[]>(`
      SELECT * FROM workflow_stages WHERE work_order_id = ? AND status = 'active' LIMIT 1
    `, [workOrderId]);

    if (!activeStages.length) {
      return res.status(400).json({ success: false, error: 'No active stage found' });
    }

    const currentStage = activeStages[0];

    // Complete current stage
    await pool.query(
      'UPDATE workflow_stages SET status = ?, completed_at = NOW() WHERE id = ?',
      ['completed', currentStage.id]
    );

    // Activate next stage
    const [nextStage] = await pool.query<RowDataPacket[]>(`
      SELECT * FROM workflow_stages 
      WHERE work_order_id = ? AND stage_order = ? LIMIT 1
    `, [workOrderId, currentStage.stage_order + 1]);

    if (nextStage.length) {
      await pool.query(
        'UPDATE workflow_stages SET status = ?, started_at = NOW() WHERE id = ?',
        ['active', nextStage[0].id]
      );
    }

    // Log activity
    await pool.query(
      `INSERT INTO activity_log (entity_type, entity_id, action, details, performed_by) 
       VALUES ('workflow', ?, 'stage_advanced', ?, 'AI System')`,
      [workOrderId, `Advanced from ${currentStage.stage_name} to ${nextStage.length ? nextStage[0].stage_name : 'Completed'}`]
    );

    res.json({ success: true, message: 'Workflow advanced' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// GET /api/activity-log - Recent activity log
export async function getActivityLog(req: Request, res: Response) {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const [logs] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM activity_log ORDER BY created_at DESC LIMIT ?',
      [limit]
    );
    res.json({ success: true, data: logs });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// GET /api/dashboard - Full dashboard stats
export async function getDashboard(req: Request, res: Response) {
  try {
    const [aircraft] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) as count FROM aircraft');
    const [alerts] = await pool.query<RowDataPacket[]>(`SELECT COUNT(*) as count FROM predictive_alerts WHERE status = 'active'`);
    const [maintenance] = await pool.query<RowDataPacket[]>(`SELECT COUNT(*) as count FROM aircraft WHERE status = 'maintenance'`);
    const [engineers] = await pool.query<RowDataPacket[]>(`SELECT COUNT(*) as count FROM engineers WHERE status = 'available'`);
    const [shipments] = await pool.query<RowDataPacket[]>(`SELECT COUNT(*) as count FROM shipment_tracking WHERE status IN ('in-transit','picked-up')`);
    const [workOrders] = await pool.query<RowDataPacket[]>(`SELECT COUNT(*) as count FROM work_orders WHERE status IN ('pending','assigned','in-progress')`);

    res.json({
      success: true,
      data: {
        totalAircraft: aircraft[0].count,
        activeAlerts: alerts[0].count,
        inMaintenance: maintenance[0].count,
        availableEngineers: engineers[0].count,
        partsInTransit: shipments[0].count,
        activeWorkOrders: workOrders[0].count,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}
