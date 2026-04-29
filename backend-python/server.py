"""
Southwest Predictive Maintenance - Python Backend
Flask REST API + WebSocket (via flask-socketio)
Port 3001 (HTTP) / 3002 (WebSocket)
"""

import json
import threading
import time
from datetime import date, datetime
from decimal import Decimal

from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_socketio import SocketIO

from config import config
from database import test_connection
from controllers import alerts_controller, workforce_controller, parts_controller, workflow_controller
from websocket_handler import start_live_updates, register_client, unregister_client
from simulation_service import start_simulation


app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

socketio = SocketIO(app, cors_allowed_origins="*")


# --- Custom JSON serializer for dates/decimals ---
class CustomEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, (datetime, date)):
            return obj.isoformat()
        if isinstance(obj, Decimal):
            return float(obj)
        if isinstance(obj, bytes):
            return obj.decode("utf-8")
        if isinstance(obj, bytearray):
            return obj.decode("utf-8")
        return super().default(obj)


def success_response(data, status=200):
    return app.response_class(
        response=json.dumps({"success": True, "data": data}, cls=CustomEncoder),
        status=status,
        mimetype="application/json",
    )


def error_response(message, status=500):
    return app.response_class(
        response=json.dumps({"success": False, "error": message}),
        status=status,
        mimetype="application/json",
    )


# ==================== ROUTES ====================

# --- Health ---
@app.route("/health")
def health():
    return success_response({"status": "ok", "service": "Southwest Predictive Maintenance Python API"})


@app.route("/")
def root():
    endpoints = {
        "alerts": "/api/alerts",
        "alerts_stats": "/api/alerts/stats",
        "alert_detail": "/api/alerts/:aircraftId",
        "alert_sensors": "/api/alerts/:aircraftId/sensors",
        "engineers": "/api/workforce/engineers",
        "engineer_summary": "/api/workforce/engineers/summary",
        "assigned_engineers": "/api/workforce/engineers/assigned/:woId",
        "work_orders": "/api/workforce/work-orders",
        "work_order_detail": "/api/workforce/work-orders/:id",
        "troubleshooting_update": "PUT /api/workforce/troubleshooting/:stepId/status",
        "parts": "/api/scm/parts",
        "required_parts": "/api/scm/parts/required/:alertId",
        "inventory": "/api/scm/inventory",
        "suppliers": "/api/scm/suppliers",
        "procurement": "/api/scm/procurement",
        "shipments": "/api/scm/shipments",
        "warehouses": "/api/scm/warehouses",
        "critical_stock": "/api/scm/critical-stock",
        "shipment_progress": "PUT /api/scm/shipments/:trackingId/progress",
        "dashboard": "/api/workflow/dashboard",
        "activity_log": "/api/workflow/activity-log",
        "workflow": "/api/workflow/:workOrderId",
        "agents": "/api/workflow/:workOrderId/agents",
        "advance_workflow": "PUT /api/workflow/:workOrderId/advance",
    }
    return success_response({
        "message": "Southwest Predictive Maintenance Python API",
        "version": "1.0.0",
        "endpoints": endpoints,
    })


# ==================== ALERTS ====================

@app.route("/api/alerts")
def api_alerts():
    try:
        return success_response(alerts_controller.get_alerts())
    except Exception as e:
        return error_response(str(e))


@app.route("/api/alerts/stats")
def api_alert_stats():
    try:
        return success_response(alerts_controller.get_alert_stats())
    except Exception as e:
        return error_response(str(e))


@app.route("/api/alerts/<aircraft_id>")
def api_alert_detail(aircraft_id):
    try:
        result = alerts_controller.get_alert_detail(aircraft_id)
        if result is None:
            return error_response("Alert not found", 404)
        return success_response(result)
    except Exception as e:
        return error_response(str(e))


@app.route("/api/alerts/<aircraft_id>/sensors")
def api_alert_sensors(aircraft_id):
    try:
        return success_response(alerts_controller.get_sensor_readings(aircraft_id))
    except Exception as e:
        return error_response(str(e))


# ==================== WORKFORCE ====================

@app.route("/api/workforce/engineers")
def api_engineers():
    try:
        return success_response(workforce_controller.get_engineers())
    except Exception as e:
        return error_response(str(e))


@app.route("/api/workforce/engineers/summary")
def api_workforce_summary():
    try:
        return success_response(workforce_controller.get_workforce_summary())
    except Exception as e:
        return error_response(str(e))


@app.route("/api/workforce/engineers/assigned/<int:wo_id>")
def api_assigned_engineers(wo_id):
    try:
        return success_response(workforce_controller.get_assigned_engineers(wo_id))
    except Exception as e:
        return error_response(str(e))


@app.route("/api/workforce/work-orders")
def api_work_orders():
    try:
        return success_response(workforce_controller.get_work_orders())
    except Exception as e:
        return error_response(str(e))


@app.route("/api/workforce/work-orders/<int:work_order_id>")
def api_work_order_detail(work_order_id):
    try:
        result = workforce_controller.get_work_order_detail(work_order_id)
        if result is None:
            return error_response("Work order not found", 404)
        return success_response(result)
    except Exception as e:
        return error_response(str(e))


@app.route("/api/workforce/troubleshooting/<int:step_id>/status", methods=["PUT"])
def api_update_troubleshooting(step_id):
    try:
        body = request.get_json()
        status = body.get("status") if body else None
        if not status:
            return error_response("Status is required", 400)
        return success_response(workforce_controller.update_troubleshooting_step(step_id, status))
    except Exception as e:
        return error_response(str(e))


# ==================== SCM / PARTS ====================

@app.route("/api/scm/parts")
def api_parts():
    try:
        category = request.args.get("category")
        in_stock = request.args.get("in_stock")
        condition = request.args.get("condition")
        if in_stock is not None:
            in_stock = in_stock.lower() in ("true", "1", "yes")
        return success_response(parts_controller.get_parts(category, in_stock, condition))
    except Exception as e:
        return error_response(str(e))


@app.route("/api/scm/parts/required/<int:alert_id>")
def api_required_parts(alert_id):
    try:
        return success_response(parts_controller.get_required_parts(alert_id))
    except Exception as e:
        return error_response(str(e))


@app.route("/api/scm/inventory")
def api_inventory():
    try:
        return success_response(parts_controller.get_inventory_categories())
    except Exception as e:
        return error_response(str(e))


@app.route("/api/scm/suppliers")
def api_suppliers():
    try:
        return success_response(parts_controller.get_suppliers())
    except Exception as e:
        return error_response(str(e))


@app.route("/api/scm/procurement")
def api_procurement():
    try:
        return success_response(parts_controller.get_procurement_orders())
    except Exception as e:
        return error_response(str(e))


@app.route("/api/scm/shipments")
def api_shipments():
    try:
        return success_response(parts_controller.get_shipments())
    except Exception as e:
        return error_response(str(e))


@app.route("/api/scm/warehouses")
def api_warehouses():
    try:
        return success_response(parts_controller.get_warehouses())
    except Exception as e:
        return error_response(str(e))


@app.route("/api/scm/critical-stock")
def api_critical_stock():
    try:
        return success_response(parts_controller.get_critical_stock())
    except Exception as e:
        return error_response(str(e))


@app.route("/api/scm/shipments/<tracking_id>/progress", methods=["PUT"])
def api_update_shipment(tracking_id):
    try:
        body = request.get_json()
        progress = body.get("progress")
        status = body.get("status")
        current_location = body.get("current_location")
        return success_response(parts_controller.update_shipment_progress(tracking_id, progress, status, current_location))
    except Exception as e:
        return error_response(str(e))


# ==================== WORKFLOW ====================

@app.route("/api/workflow/dashboard")
def api_dashboard():
    try:
        return success_response(workflow_controller.get_dashboard())
    except Exception as e:
        return error_response(str(e))


@app.route("/api/workflow/activity-log")
def api_activity_log():
    try:
        return success_response(workflow_controller.get_activity_log())
    except Exception as e:
        return error_response(str(e))


@app.route("/api/workflow/<int:work_order_id>")
def api_workflow(work_order_id):
    try:
        return success_response(workflow_controller.get_workflow(work_order_id))
    except Exception as e:
        return error_response(str(e))


@app.route("/api/workflow/<int:work_order_id>/agents")
def api_agents(work_order_id):
    try:
        return success_response(workflow_controller.get_agent_activity(work_order_id))
    except Exception as e:
        return error_response(str(e))


@app.route("/api/workflow/<int:work_order_id>/advance", methods=["PUT"])
def api_advance_workflow(work_order_id):
    try:
        return success_response(workflow_controller.advance_workflow(work_order_id))
    except Exception as e:
        return error_response(str(e))


# ==================== STARTUP ====================

if __name__ == "__main__":
    print("\n🛫 Southwest Predictive Maintenance - Python Backend")
    print("=" * 55)

    # Test database
    if not test_connection():
        print("❌ Cannot start without database connection")
        exit(1)

    port = config["server"]["port"]

    # Start simulation and live updates after a short delay to let server bind
    def start_background():
        time.sleep(2)
        try:
            start_simulation()
            start_live_updates()
        except Exception as e:
            print(f"Background services error: {e}")

    bg = threading.Thread(target=start_background, daemon=True)
    bg.start()

    print(f"\n🚀 API Server running on http://localhost:{port}")
    print(f"📡 WebSocket updates will start in background")
    print(f"📋 API Docs: http://localhost:{port}/\n")

    app.run(host="0.0.0.0", port=port, debug=False, threaded=True, use_reloader=False)
