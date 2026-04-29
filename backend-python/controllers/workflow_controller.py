"""Workflow Controller - Workflow stages, agents, dashboard"""

import json
from database import query, execute


def get_workflow(work_order_id):
    """GET /api/workflow/:workOrderId"""
    stages = query("""
        SELECT * FROM workflow_stages
        WHERE work_order_id = %s ORDER BY stage_order
    """, (work_order_id,))

    total = len(stages)
    completed = sum(1 for s in stages if s["status"] == "completed")
    progress = round((completed / total) * 100) if total > 0 else 0

    return {
        "stages": stages,
        "progress": progress,
        "total_stages": total,
        "completed_stages": completed,
    }


def get_agent_activity(work_order_id):
    """GET /api/workflow/:workOrderId/agents"""
    rows = query("""
        SELECT * FROM agent_activity
        WHERE work_order_id = %s ORDER BY id
    """, (work_order_id,))

    for r in rows:
        for field in ("tasks", "outputs"):
            if isinstance(r.get(field), str):
                try:
                    r[field] = json.loads(r[field])
                except:
                    pass
    return rows


def advance_workflow(work_order_id):
    """PUT /api/workflow/:workOrderId/advance"""
    # Find current active stage
    active = query("""
        SELECT * FROM workflow_stages
        WHERE work_order_id = %s AND status = 'active'
        ORDER BY stage_order LIMIT 1
    """, (work_order_id,))

    if not active:
        return {"success": False, "message": "No active stage found"}

    current = active[0]

    # Complete current stage
    execute(
        "UPDATE workflow_stages SET status = 'completed', completed_at = NOW() WHERE id = %s",
        (current["id"],),
    )

    # Activate next stage
    next_stage = query("""
        SELECT * FROM workflow_stages
        WHERE work_order_id = %s AND stage_order = %s
    """, (work_order_id, current["stage_order"] + 1))

    if next_stage:
        execute(
            "UPDATE workflow_stages SET status = 'active', started_at = NOW() WHERE id = %s",
            (next_stage[0]["id"],),
        )

    # Log activity
    execute(
        "INSERT INTO activity_log (entity_type, entity_id, action, details, performed_by) VALUES (%s, %s, %s, %s, %s)",
        ("workflow", work_order_id, "stage_advanced", f"Stage '{current['stage_name']}' completed", "System"),
    )

    return {"success": True, "completed_stage": current["stage_name"]}


def get_activity_log():
    """GET /api/workflow/activity-log"""
    return query("SELECT * FROM activity_log ORDER BY created_at DESC LIMIT 50")


def get_dashboard():
    """GET /api/workflow/dashboard"""
    total_aircraft = query("SELECT COUNT(*) as count FROM aircraft")
    active_alerts = query("SELECT COUNT(*) as count FROM predictive_alerts WHERE status IN ('active','acknowledged')")
    in_maintenance = query("SELECT COUNT(*) as count FROM aircraft WHERE status = 'maintenance'")
    available_engineers = query("SELECT COUNT(*) as count FROM engineers WHERE status = 'available'")
    parts_in_transit = query("SELECT COUNT(*) as count FROM shipment_tracking WHERE status IN ('in-transit','picked-up','out-for-delivery')")
    active_work_orders = query("SELECT COUNT(*) as count FROM work_orders WHERE status IN ('pending','assigned','in-progress')")

    return {
        "total_aircraft": total_aircraft[0]["count"],
        "active_alerts": active_alerts[0]["count"],
        "in_maintenance": in_maintenance[0]["count"],
        "available_engineers": available_engineers[0]["count"],
        "parts_in_transit": parts_in_transit[0]["count"],
        "active_work_orders": active_work_orders[0]["count"],
    }
