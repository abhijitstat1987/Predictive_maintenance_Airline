"""Workforce Controller - Engineers, work orders, troubleshooting"""

import json
from database import query, execute


def get_engineers():
    """GET /api/workforce/engineers"""
    rows = query("SELECT * FROM engineers ORDER BY name")
    for r in rows:
        if isinstance(r.get("certifications"), str):
            try:
                r["certifications"] = json.loads(r["certifications"])
            except:
                pass
    return rows


def get_assigned_engineers(work_order_id):
    """GET /api/workforce/engineers/assigned/:woId"""
    rows = query("""
        SELECT e.* FROM engineers e
        JOIN work_order_engineers woe ON e.id = woe.engineer_id
        WHERE woe.work_order_id = %s
    """, (work_order_id,))
    for r in rows:
        if isinstance(r.get("certifications"), str):
            try:
                r["certifications"] = json.loads(r["certifications"])
            except:
                pass
    return rows


def get_workforce_summary():
    """GET /api/workforce/engineers/summary"""
    total = query("SELECT COUNT(*) as count FROM engineers")
    available = query("SELECT COUNT(*) as count FROM engineers WHERE status = 'available'")
    assigned = query("SELECT COUNT(*) as count FROM engineers WHERE status = 'assigned'")
    busy = query("SELECT COUNT(*) as count FROM engineers WHERE status = 'busy'")

    return {
        "total": total[0]["count"],
        "available": available[0]["count"],
        "assigned": assigned[0]["count"],
        "busy": busy[0]["count"],
    }


def get_work_orders():
    """GET /api/workforce/work-orders"""
    rows = query("""
        SELECT wo.*, a.aircraft_type, a.current_location,
               pa.alert_type, pa.prediction, pa.affected_system
        FROM work_orders wo
        JOIN aircraft a ON wo.aircraft_id = a.aircraft_id
        LEFT JOIN predictive_alerts pa ON wo.alert_id = pa.id
        ORDER BY
            CASE wo.priority WHEN 'urgent' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 ELSE 4 END,
            wo.created_at DESC
    """)
    return rows


def get_work_order_detail(work_order_id):
    """GET /api/workforce/work-orders/:id"""
    orders = query("""
        SELECT wo.*, a.aircraft_type, a.current_location,
               pa.alert_type, pa.prediction, pa.affected_system, pa.probability
        FROM work_orders wo
        JOIN aircraft a ON wo.aircraft_id = a.aircraft_id
        LEFT JOIN predictive_alerts pa ON wo.alert_id = pa.id
        WHERE wo.id = %s
    """, (work_order_id,))

    if not orders:
        return None

    order = orders[0]

    steps = query("""
        SELECT * FROM troubleshooting_steps
        WHERE work_order_id = %s ORDER BY step_number
    """, (work_order_id,))

    engineers = get_assigned_engineers(work_order_id)

    return {
        "work_order": order,
        "troubleshooting_steps": steps,
        "assigned_engineers": engineers,
    }


def update_troubleshooting_step(step_id, status):
    """PUT /api/workforce/troubleshooting/:stepId/status"""
    completed_at = "NOW()" if status == "completed" else "NULL"

    if status == "completed":
        execute(
            "UPDATE troubleshooting_steps SET status = %s, completed_at = NOW() WHERE id = %s",
            (status, step_id),
        )
    else:
        execute(
            "UPDATE troubleshooting_steps SET status = %s, completed_at = NULL WHERE id = %s",
            (status, step_id),
        )

    # Log the activity
    step = query("SELECT * FROM troubleshooting_steps WHERE id = %s", (step_id,))
    if step:
        execute(
            "INSERT INTO activity_log (entity_type, entity_id, action, details, performed_by) VALUES (%s, %s, %s, %s, %s)",
            ("troubleshooting", step_id, f"step_{status}", f"Step {step[0]['step_number']}: {step[0]['title']} - {status}", "Engineer"),
        )

    return {"success": True, "step_id": step_id, "status": status}
