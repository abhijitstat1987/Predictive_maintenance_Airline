"""Simulation Service - Background simulation of degradation, workflow, inventory"""

import random
import threading
import time
from database import query, execute
import json


def simulate_degradation():
    try:
        aircraft = query("SELECT aircraft_id FROM aircraft WHERE status = 'operational' ORDER BY RAND() LIMIT 1")
        if not aircraft:
            return
        ac_id = aircraft[0]["aircraft_id"]
        vib = round(3 + random.random() * 4, 2)
        temp = round(65 + random.random() * 10, 1)
        pres = round(2950 + random.random() * 100)
        flow = round(18 + random.random() * 2, 1)
        execute(
            """INSERT INTO sensor_readings (aircraft_id, vibration_level, vibration_status, temperature, temperature_status, pressure, pressure_status, flow_rate, flow_rate_status)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            (ac_id, vib, 'Warning' if vib > 7 else 'Normal',
             temp, 'Warning' if temp > 73 else 'Normal',
             pres, 'Low' if pres < 2970 else 'Normal',
             flow, 'Normal'),
        )
    except Exception as e:
        print(f"Degradation simulation error: {e}")


def simulate_workflow_progression():
    try:
        processing = query("""
            SELECT * FROM agent_activity
            WHERE status = 'processing'
            AND started_at < DATE_SUB(NOW(), INTERVAL 5 MINUTE)
            LIMIT 1
        """)
        if processing:
            agent = processing[0]
            tasks = agent["tasks"]
            if isinstance(tasks, str):
                tasks = json.loads(tasks)
            outputs = [f"✓ {task} - Complete" for task in tasks]
            execute(
                "UPDATE agent_activity SET status = 'completed', outputs = %s, completed_at = NOW() WHERE id = %s",
                (json.dumps(outputs), agent["id"]),
            )
            idle = query("""
                SELECT * FROM agent_activity
                WHERE work_order_id = %s AND status = 'idle'
                ORDER BY id LIMIT 1
            """, (agent["work_order_id"],))
            if idle:
                execute(
                    "UPDATE agent_activity SET status = 'processing', started_at = NOW() WHERE id = %s",
                    (idle[0]["id"],),
                )
    except Exception as e:
        print(f"Workflow progression error: {e}")


def simulate_inventory_changes():
    try:
        execute("""
            UPDATE inventory_categories
            SET available = GREATEST(0, available + FLOOR(RAND() * 5) - 2),
                reserved = GREATEST(0, reserved + FLOOR(RAND() * 3) - 1)
            WHERE category = (SELECT category FROM (SELECT category FROM inventory_categories ORDER BY RAND() LIMIT 1) t)
        """)
    except Exception as e:
        print(f"Inventory simulation error: {e}")


def start_simulation():
    print("🎮 Live simulation engine started")

    def degradation_loop():
        while True:
            simulate_degradation()
            time.sleep(10)

    def workflow_loop():
        while True:
            simulate_workflow_progression()
            time.sleep(120)

    def inventory_loop():
        while True:
            simulate_inventory_changes()
            time.sleep(60)

    for fn in (degradation_loop, workflow_loop, inventory_loop):
        t = threading.Thread(target=fn, daemon=True)
        t.start()
