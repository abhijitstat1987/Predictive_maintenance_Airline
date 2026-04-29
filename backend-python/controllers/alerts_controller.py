"""Alerts Controller - All alert-related API handlers"""

import json
from database import query


def get_alerts():
    """GET /api/alerts - Get all alerts with aircraft info"""
    rows = query("""
        SELECT pa.*, a.aircraft_type, a.total_flight_hours, a.total_flight_cycles,
               a.current_location, a.status as aircraft_status
        FROM predictive_alerts pa
        JOIN aircraft a ON pa.aircraft_id = a.aircraft_id
        ORDER BY
            CASE pa.alert_type WHEN 'critical' THEN 1 WHEN 'warning' THEN 2 ELSE 3 END,
            pa.created_at DESC
    """)
    return rows


def get_alert_detail(aircraft_id):
    """GET /api/alerts/:aircraftId - Get detailed alert info"""
    alerts = query("""
        SELECT pa.*, a.aircraft_type, a.total_flight_hours, a.total_flight_cycles,
               a.current_location, a.last_maintenance_date, a.next_scheduled_maintenance
        FROM predictive_alerts pa
        JOIN aircraft a ON pa.aircraft_id = a.aircraft_id
        WHERE pa.aircraft_id = %s
    """, (aircraft_id,))

    if not alerts:
        return None

    alert = alerts[0]
    alert_id = alert["id"]

    sensors = query("""
        SELECT * FROM sensor_readings
        WHERE aircraft_id = %s ORDER BY recorded_at DESC LIMIT 20
    """, (aircraft_id,))

    root_cause = query("""
        SELECT * FROM root_cause_analysis
        WHERE alert_id = %s ORDER BY step_number
    """, (alert_id,))

    risk = query("""
        SELECT * FROM risk_assessments WHERE alert_id = %s
    """, (alert_id,))

    past_events = query("""
        SELECT * FROM past_events WHERE aircraft_id = %s ORDER BY event_date DESC
    """, (aircraft_id,))

    return {
        "alert": alert,
        "sensor_readings": sensors,
        "root_cause_analysis": root_cause,
        "risk_assessment": risk[0] if risk else None,
        "past_events": past_events,
    }


def get_alert_stats():
    """GET /api/alerts/stats - Get alert statistics"""
    total = query("SELECT COUNT(*) as count FROM predictive_alerts")
    active = query("SELECT COUNT(*) as count FROM predictive_alerts WHERE status = 'active'")
    critical = query("SELECT COUNT(*) as count FROM predictive_alerts WHERE alert_type = 'critical' AND status IN ('active','acknowledged')")
    warning = query("SELECT COUNT(*) as count FROM predictive_alerts WHERE alert_type = 'warning' AND status IN ('active','acknowledged')")

    return {
        "total": total[0]["count"],
        "active": active[0]["count"],
        "critical": critical[0]["count"],
        "warning": warning[0]["count"],
    }


def get_sensor_readings(aircraft_id):
    """GET /api/alerts/:aircraftId/sensors - Get sensor readings"""
    rows = query("""
        SELECT * FROM sensor_readings
        WHERE aircraft_id = %s ORDER BY recorded_at DESC LIMIT 50
    """, (aircraft_id,))
    return rows
