import { Request, Response } from 'express';
import pool from '../config/database';
import { RowDataPacket } from 'mysql2';

// GET /api/alerts - All predictive alerts with aircraft info
export async function getAlerts(req: Request, res: Response) {
  try {
    const [alerts] = await pool.query<RowDataPacket[]>(`
      SELECT pa.*, a.aircraft_type, a.total_flight_hours, a.current_location,
             a.last_maintenance_date, a.next_scheduled_maintenance
      FROM predictive_alerts pa
      JOIN aircraft a ON pa.aircraft_id = a.aircraft_id
      WHERE pa.status IN ('active', 'acknowledged')
      ORDER BY FIELD(pa.alert_type, 'critical', 'warning', 'info'), pa.probability DESC
    `);
    res.json({ success: true, data: alerts });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// GET /api/alerts/:aircraftId - Single alert detail
export async function getAlertDetail(req: Request, res: Response) {
  try {
    const { aircraftId } = req.params;

    const [alert] = await pool.query<RowDataPacket[]>(`
      SELECT pa.*, a.aircraft_type, a.total_flight_hours, a.total_flight_cycles,
             a.current_location, a.last_maintenance_date, a.next_scheduled_maintenance, a.status as aircraft_status
      FROM predictive_alerts pa
      JOIN aircraft a ON pa.aircraft_id = a.aircraft_id
      WHERE pa.aircraft_id = ? AND pa.status IN ('active', 'acknowledged')
      LIMIT 1
    `, [aircraftId]);

    if (!alert.length) {
      return res.status(404).json({ success: false, error: 'Alert not found' });
    }

    // Get sensor readings
    const [sensors] = await pool.query<RowDataPacket[]>(`
      SELECT * FROM sensor_readings 
      WHERE aircraft_id = ? 
      ORDER BY recorded_at DESC LIMIT 20
    `, [aircraftId]);

    // Get root cause analysis
    const [rootCauses] = await pool.query<RowDataPacket[]>(`
      SELECT rca.* FROM root_cause_analysis rca
      WHERE rca.alert_id = ?
      ORDER BY rca.step_number
    `, [alert[0].id]);

    // Get risk assessment
    const [riskAssessment] = await pool.query<RowDataPacket[]>(`
      SELECT * FROM risk_assessments WHERE alert_id = ? LIMIT 1
    `, [alert[0].id]);

    // Get past events for similar aircraft
    const [pastEvents] = await pool.query<RowDataPacket[]>(`
      SELECT * FROM past_events ORDER BY event_date DESC LIMIT 5
    `);

    res.json({
      success: true,
      data: {
        alert: alert[0],
        sensorReadings: sensors,
        rootCauseAnalysis: rootCauses,
        riskAssessment: riskAssessment[0] || null,
        pastEvents,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// GET /api/alerts/stats - Dashboard stats
export async function getAlertStats(req: Request, res: Response) {
  try {
    const [totalAircraft] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) as count FROM aircraft');
    const [activeAlerts] = await pool.query<RowDataPacket[]>(`SELECT COUNT(*) as count FROM predictive_alerts WHERE status = 'active'`);
    const [inMaintenance] = await pool.query<RowDataPacket[]>(`SELECT COUNT(*) as count FROM aircraft WHERE status = 'maintenance'`);
    const [criticalAlerts] = await pool.query<RowDataPacket[]>(`SELECT COUNT(*) as count FROM predictive_alerts WHERE alert_type = 'critical' AND status = 'active'`);
    const [warningAlerts] = await pool.query<RowDataPacket[]>(`SELECT COUNT(*) as count FROM predictive_alerts WHERE alert_type = 'warning' AND status = 'active'`);

    res.json({
      success: true,
      data: {
        totalAircraft: totalAircraft[0].count,
        activeAlerts: activeAlerts[0].count,
        inMaintenance: inMaintenance[0].count,
        criticalAlerts: criticalAlerts[0].count,
        warningAlerts: warningAlerts[0].count,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// GET /api/sensor-readings/:aircraftId - Live sensor readings
export async function getSensorReadings(req: Request, res: Response) {
  try {
    const { aircraftId } = req.params;
    const [readings] = await pool.query<RowDataPacket[]>(`
      SELECT * FROM sensor_readings 
      WHERE aircraft_id = ? 
      ORDER BY recorded_at DESC LIMIT 50
    `, [aircraftId]);
    res.json({ success: true, data: readings });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
}
