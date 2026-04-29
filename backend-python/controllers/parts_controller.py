"""Parts / SCM Controller - Parts, inventory, suppliers, procurement, shipments"""

from database import query, execute


def get_parts(category=None, in_stock=None, condition=None):
    """GET /api/scm/parts"""
    sql = "SELECT * FROM parts WHERE 1=1"
    params = []
    if category:
        sql += " AND category = %s"
        params.append(category)
    if in_stock is not None:
        sql += " AND in_stock = %s"
        params.append(in_stock)
    if condition:
        sql += " AND condition_state = %s"
        params.append(condition)
    sql += " ORDER BY category, part_number"
    return query(sql, tuple(params) if params else None)


def get_required_parts(alert_id):
    """GET /api/scm/parts/required/:alertId"""
    alert = query("SELECT affected_system FROM predictive_alerts WHERE id = %s", (alert_id,))
    if not alert:
        return []
    system = alert[0]["affected_system"]
    # Map system to category
    category_map = {
        "Hydraulic System A": "Hydraulic Systems",
        "Engine #1": "Engine Components",
        "Landing Gear": "Landing Gear",
        "Auxiliary Power Unit": "Auxiliary Power Unit",
        "Environmental Control System": "Environmental Control",
        "Bleed Air System": "Bleed Air System",
        "Braking System": "Braking System",
        "Avionics - NAV": "Avionics",
    }
    cat = category_map.get(system, system)
    return query("SELECT * FROM parts WHERE category = %s", (cat,))


def get_inventory_categories():
    """GET /api/scm/inventory"""
    return query("SELECT * FROM inventory_categories ORDER BY category")


def get_suppliers():
    """GET /api/scm/suppliers"""
    rows = query("""
        SELECT s.*, GROUP_CONCAT(p.part_number) as supplied_parts
        FROM suppliers s
        LEFT JOIN supplier_parts sp ON s.id = sp.supplier_id
        LEFT JOIN parts p ON sp.part_id = p.id
        GROUP BY s.id
        ORDER BY s.rating DESC
    """)
    for r in rows:
        if r.get("supplied_parts"):
            r["supplied_parts"] = r["supplied_parts"].split(",")
        else:
            r["supplied_parts"] = []
    return rows


def get_procurement_orders():
    """GET /api/scm/procurement"""
    return query("""
        SELECT po.*, p.part_number, p.description as part_description, s.name as supplier_name
        FROM procurement_orders po
        JOIN parts p ON po.part_id = p.id
        JOIN suppliers s ON po.supplier_id = s.id
        ORDER BY po.order_date DESC
    """)


def get_shipments():
    """GET /api/scm/shipments"""
    return query("""
        SELECT st.*, p.part_number, p.description as part_description
        FROM shipment_tracking st
        JOIN procurement_orders po ON st.procurement_order_id = po.id
        JOIN parts p ON po.part_id = p.id
        ORDER BY st.estimated_arrival
    """)


def get_warehouses():
    """GET /api/scm/warehouses"""
    return query("SELECT * FROM warehouses ORDER BY distance_miles")


def get_critical_stock():
    """GET /api/scm/critical-stock"""
    return query("SELECT * FROM critical_stock_alerts ORDER BY current_stock ASC")


def update_shipment_progress(tracking_id, progress, status=None, current_location=None):
    """PUT /api/scm/shipments/:trackingId/progress"""
    sql = "UPDATE shipment_tracking SET progress = %s"
    params = [progress]
    if status:
        sql += ", status = %s"
        params.append(status)
    if current_location:
        sql += ", current_location = %s"
        params.append(current_location)
    sql += " WHERE tracking_id = %s"
    params.append(tracking_id)
    execute(sql, tuple(params))
    return {"success": True, "tracking_id": tracking_id}
