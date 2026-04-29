import pool from '../config/database';
import { RowDataPacket } from 'mysql2';

/**
 * LiveSimulationService
 * Runs background cron-like jobs to simulate real-world predictive maintenance events:
 * - New alerts being generated
 * - Agent workflows progressing
 * - Sensor degradation patterns
 * - Inventory changes
 */

// Simulate gradual degradation for monitored aircraft
async function simulateDegradation() {
  try {
    // Randomly pick an aircraft and slightly degrade a sensor value
    const [aircraft] = await pool.query<RowDataPacket[]>(`
      SELECT aircraft_id FROM aircraft WHERE status = 'operational' ORDER BY RAND() LIMIT 1
    `);

    if (!aircraft.length) return;

    const acId = aircraft[0].aircraft_id;

    // Add a new sensor reading showing slight degradation
    const vibration = +(3 + Math.random() * 4).toFixed(2); // 3-7 range (normal to warning)
    const temperature = +(65 + Math.random() * 10).toFixed(1);
    const pressure = +(2950 + Math.random() * 100).toFixed(0);
    const flowRate = +(18 + Math.random() * 2).toFixed(1);

    await pool.query(
      `INSERT INTO sensor_readings (aircraft_id, vibration_level, vibration_status, temperature, temperature_status, pressure, pressure_status, flow_rate, flow_rate_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [acId, vibration, vibration > 7 ? 'Warning' : 'Normal',
       temperature, temperature > 73 ? 'Warning' : 'Normal',
       pressure, pressure < 2970 ? 'Low' : 'Normal',
       flowRate, 'Normal']
    );
  } catch (error) {
    console.error('Degradation simulation error:', error);
  }
}

// Simulate workflow auto-progression
async function simulateWorkflowProgression() {
  try {
    // Check for agent activity that's been "processing" for a while and complete it
    const [processing] = await pool.query<RowDataPacket[]>(`
      SELECT * FROM agent_activity 
      WHERE status = 'processing' 
      AND started_at < DATE_SUB(NOW(), INTERVAL 5 MINUTE)
      LIMIT 1
    `);

    if (processing.length) {
      const agent = processing[0];
      const tasks = typeof agent.tasks === 'string' ? JSON.parse(agent.tasks) : agent.tasks;

      // Generate realistic outputs
      const outputs: string[] = [];
      tasks.forEach((task: string) => {
        outputs.push(`✓ ${task} - Complete`);
      });

      await pool.query(
        `UPDATE agent_activity SET status = 'completed', outputs = ?, completed_at = NOW() WHERE id = ?`,
        [JSON.stringify(outputs), agent.id]
      );

      // Activate the next idle agent
      const [idle] = await pool.query<RowDataPacket[]>(`
        SELECT * FROM agent_activity 
        WHERE work_order_id = ? AND status = 'idle'
        ORDER BY id LIMIT 1
      `, [agent.work_order_id]);

      if (idle.length) {
        await pool.query(
          `UPDATE agent_activity SET status = 'processing', started_at = NOW() WHERE id = ?`,
          [idle[0].id]
        );
      }
    }
  } catch (error) {
    console.error('Workflow progression error:', error);
  }
}

// Auto-update inventory counts (simulate consumption)
async function simulateInventoryChanges() {
  try {
    // Randomly adjust inventory categories slightly
    await pool.query(`
      UPDATE inventory_categories 
      SET available = GREATEST(0, available + FLOOR(RAND() * 5) - 2),
          reserved = GREATEST(0, reserved + FLOOR(RAND() * 3) - 1)
      WHERE category = (SELECT category FROM (SELECT category FROM inventory_categories ORDER BY RAND() LIMIT 1) t)
    `);
  } catch (error) {
    console.error('Inventory simulation error:', error);
  }
}

export function startSimulation() {
  console.log('🎮 Live simulation engine started');

  // Sensor degradation every 10 seconds
  setInterval(simulateDegradation, 10000);

  // Workflow progression every 2 minutes
  setInterval(simulateWorkflowProgression, 120000);

  // Inventory changes every 60 seconds
  setInterval(simulateInventoryChanges, 60000);
}
