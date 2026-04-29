"""WebSocket Live Updates - Sensor data, shipment progress, agent status"""

import json
import random
import threading
import time
from database import query, execute


_clients = set()
_lock = threading.Lock()


def register_client(ws):
    with _lock:
        _clients.add(ws)


def unregister_client(ws):
    with _lock:
        _clients.discard(ws)


def broadcast(message):
    msg = json.dumps(message, default=str)
    with _lock:
        dead = set()
        for ws in _clients:
            try:
                ws.send(msg)
            except:
                dead.add(ws)
        _clients -= dead


def generate_sensor_drift(base, variance):
    return round(base + (random.random() - 0.5) * variance * 2, 2)


def push_live_sensor_data():
    if not _clients:
        return
    try:
        latest = query("SELECT * FROM sensor_readings WHERE aircraft_id = 'WN-7843' ORDER BY recorded_at DESC LIMIT 1")
        if not latest:
            return
        base = latest[0]
        vib = float(base["vibration_level"] or 0)
        temp = float(base["temperature"] or 0)
        pres = float(base["pressure"] or 0)
        flow = float(base["flow_rate"] or 0)

        new_vib = generate_sensor_drift(vib * 1.002, 0.3)
        new_temp = generate_sensor_drift(temp * 1.001, 0.5)
        new_pres = generate_sensor_drift(pres * 0.999, 10)
        new_flow = generate_sensor_drift(flow, 0.2)

        execute(
            """INSERT INTO sensor_readings (aircraft_id, alert_id, vibration_level, vibration_status, temperature, temperature_status, pressure, pressure_status, flow_rate, flow_rate_status)
               VALUES (%s, 1, %s, %s, %s, %s, %s, %s, %s, %s)""",
            ('WN-7843', new_vib,
             'Critical' if new_vib > 10 else ('Warning' if new_vib > 7 else 'Normal'),
             new_temp,
             'High' if new_temp > 75 else ('Warning' if new_temp > 70 else 'Normal'),
             new_pres, 'Low' if new_pres < 2900 else 'Normal',
             new_flow, 'Normal'),
        )

        broadcast({
            "type": "SENSOR_UPDATE",
            "data": {
                "aircraft_id": "WN-7843",
                "vibration_level": new_vib,
                "temperature": new_temp,
                "pressure": new_pres,
                "flow_rate": new_flow,
            },
            "timestamp": time.strftime("%Y-%m-%dT%H:%M:%S"),
        })
    except Exception as e:
        print(f"Live sensor push error: {e}")


def push_shipment_updates():
    if not _clients:
        return
    try:
        shipments = query("""
            SELECT st.*, p.part_number, p.description as part_description
            FROM shipment_tracking st
            JOIN procurement_orders po ON st.procurement_order_id = po.id
            JOIN parts p ON po.part_id = p.id
            WHERE st.status IN ('in-transit', 'picked-up', 'out-for-delivery')
        """)
        for s in shipments:
            if s["progress"] < 100:
                new_progress = min(100, s["progress"] + random.randint(1, 3))
                new_status = s["status"]
                new_location = s["current_location"]
                if new_progress >= 90:
                    new_status = "out-for-delivery"
                    new_location = s["destination"]
                elif new_progress >= 50:
                    new_status = "in-transit"
                execute(
                    "UPDATE shipment_tracking SET progress = %s, status = %s, current_location = %s WHERE id = %s",
                    (new_progress, new_status, new_location, s["id"]),
                )
                broadcast({
                    "type": "SHIPMENT_UPDATE",
                    "data": {
                        "tracking_id": s["tracking_id"],
                        "part_number": s["part_number"],
                        "progress": new_progress,
                        "status": new_status,
                        "current_location": new_location,
                    },
                    "timestamp": time.strftime("%Y-%m-%dT%H:%M:%S"),
                })
    except Exception as e:
        print(f"Shipment update error: {e}")


def push_agent_updates():
    if not _clients:
        return
    try:
        agents = query("SELECT * FROM agent_activity WHERE work_order_id = 1")
        parsed = []
        for a in agents:
            for field in ("tasks", "outputs"):
                if isinstance(a.get(field), str):
                    try:
                        a[field] = json.loads(a[field])
                    except:
                        pass
            parsed.append(a)
        broadcast({
            "type": "AGENT_UPDATE",
            "data": parsed,
            "timestamp": time.strftime("%Y-%m-%dT%H:%M:%S"),
        })
    except Exception as e:
        print(f"Agent update error: {e}")


def start_live_updates():
    """Start background threads for live updates"""
    def sensor_loop():
        while True:
            push_live_sensor_data()
            time.sleep(5)

    def shipment_loop():
        while True:
            push_shipment_updates()
            time.sleep(30)

    def agent_loop():
        while True:
            push_agent_updates()
            time.sleep(15)

    for fn in (sensor_loop, shipment_loop, agent_loop):
        t = threading.Thread(target=fn, daemon=True)
        t.start()

    print("🔌 WebSocket live updates started")
