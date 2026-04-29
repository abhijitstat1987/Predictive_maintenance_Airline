import WebSocket from 'ws';
import pool from '../config/database';
import { RowDataPacket } from 'mysql2';

let wss: WebSocket.Server | null = null;

// Simulate realistic sensor drift for live updates
function generateSensorDrift(base: number, variance: number): number {
  return +(base + (Math.random() - 0.5) * variance * 2).toFixed(2);
}

// Simulate live sensor readings and push to connected clients
async function pushLiveSensorData() {
  if (!wss || wss.clients.size === 0) return;

  try {
    // Get latest sensor reading for WN-7843 as base
    const [latest] = await pool.query<RowDataPacket[]>(`
      SELECT * FROM sensor_readings WHERE aircraft_id = 'WN-7843' ORDER BY recorded_at DESC LIMIT 1
    `);

    if (!latest.length) return;
    const base = latest[0];

    // Generate a new reading with realistic drift (degradation trend)
    const newReading = {
      aircraft_id: 'WN-7843',
      vibration_level: generateSensorDrift(base.vibration_level * 1.002, 0.3), // Slowly increasing
      vibration_status: base.vibration_level > 10 ? 'Critical' : base.vibration_level > 7 ? 'Warning' : 'Normal',
      temperature: generateSensorDrift(base.temperature * 1.001, 0.5),
      temperature_status: base.temperature > 75 ? 'High' : base.temperature > 70 ? 'Warning' : 'Normal',
      pressure: generateSensorDrift(base.pressure * 0.999, 10), // Slowly decreasing
      pressure_status: base.pressure < 2900 ? 'Low' : 'Normal',
      flow_rate: generateSensorDrift(base.flow_rate, 0.2),
      flow_rate_status: 'Normal',
      recorded_at: new Date().toISOString(),
    };

    // Insert into database
    await pool.query(
      `INSERT INTO sensor_readings (aircraft_id, alert_id, vibration_level, vibration_status, temperature, temperature_status, pressure, pressure_status, flow_rate, flow_rate_status)
       VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [newReading.aircraft_id, newReading.vibration_level, newReading.vibration_status,
       newReading.temperature, newReading.temperature_status, newReading.pressure,
       newReading.pressure_status, newReading.flow_rate, newReading.flow_rate_status]
    );

    // Broadcast to all connected clients
    const message = JSON.stringify({
      type: 'SENSOR_UPDATE',
      data: newReading,
      timestamp: new Date().toISOString(),
    });

    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  } catch (error) {
    console.error('Live sensor push error:', error);
  }
}

// Simulate shipment progress updates
async function pushShipmentUpdates() {
  if (!wss || wss.clients.size === 0) return;

  try {
    const [shipments] = await pool.query<RowDataPacket[]>(`
      SELECT st.*, p.part_number, p.description as part_description
      FROM shipment_tracking st
      JOIN procurement_orders po ON st.procurement_order_id = po.id
      JOIN parts p ON po.part_id = p.id
      WHERE st.status IN ('in-transit', 'picked-up', 'out-for-delivery')
    `);

    for (const shipment of shipments) {
      if (shipment.progress < 100) {
        const newProgress = Math.min(100, shipment.progress + Math.floor(Math.random() * 3) + 1);
        let newStatus = shipment.status;
        let newLocation = shipment.current_location;

        if (newProgress >= 90) {
          newStatus = 'out-for-delivery';
          newLocation = shipment.destination;
        } else if (newProgress >= 50) {
          newStatus = 'in-transit';
        }

        await pool.query(
          'UPDATE shipment_tracking SET progress = ?, status = ?, current_location = ? WHERE id = ?',
          [newProgress, newStatus, newLocation, shipment.id]
        );

        const message = JSON.stringify({
          type: 'SHIPMENT_UPDATE',
          data: {
            tracking_id: shipment.tracking_id,
            part_number: shipment.part_number,
            progress: newProgress,
            status: newStatus,
            current_location: newLocation,
          },
          timestamp: new Date().toISOString(),
        });

        wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(message);
          }
        });
      }
    }
  } catch (error) {
    console.error('Shipment update error:', error);
  }
}

// Simulate agent status changes
async function pushAgentUpdates() {
  if (!wss || wss.clients.size === 0) return;

  try {
    const [agents] = await pool.query<RowDataPacket[]>(`
      SELECT * FROM agent_activity WHERE work_order_id = 1
    `);

    const parsed = agents.map((a: any) => ({
      ...a,
      tasks: typeof a.tasks === 'string' ? JSON.parse(a.tasks) : a.tasks,
      outputs: typeof a.outputs === 'string' ? JSON.parse(a.outputs) : a.outputs,
    }));

    const message = JSON.stringify({
      type: 'AGENT_UPDATE',
      data: parsed,
      timestamp: new Date().toISOString(),
    });

    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  } catch (error) {
    console.error('Agent update error:', error);
  }
}

export function initWebSocket(port: number) {
  wss = new WebSocket.Server({ port });

  wss.on('connection', (ws) => {
    console.log('🔌 WebSocket client connected');

    ws.send(JSON.stringify({
      type: 'CONNECTED',
      message: 'Connected to Southwest Predictive Maintenance Live Feed',
      timestamp: new Date().toISOString(),
    }));

    ws.on('close', () => {
      console.log('🔌 WebSocket client disconnected');
    });

    ws.on('message', (data) => {
      try {
        const msg = JSON.parse(data.toString());
        console.log('📨 Received:', msg);
      } catch {
        // ignore non-JSON messages
      }
    });
  });

  // Live sensor updates every 5 seconds
  setInterval(pushLiveSensorData, 5000);

  // Shipment progress every 30 seconds
  setInterval(pushShipmentUpdates, 30000);

  // Agent status updates every 15 seconds
  setInterval(pushAgentUpdates, 15000);

  console.log(`🔌 WebSocket server running on ws://localhost:${port}`);
  return wss;
}
