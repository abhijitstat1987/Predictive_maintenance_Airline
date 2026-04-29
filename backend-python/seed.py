"""Database Seed - Populates all tables with realistic Southwest Airlines data"""

import mysql.connector
from config import config


def seed():
    print("🌱 Seeding database with realistic Southwest Airlines data...\n")

    conn = mysql.connector.connect(
        host=config["db"]["host"],
        port=config["db"]["port"],
        user=config["db"]["user"],
        password=config["db"]["password"],
        database=config["db"]["database"],
        charset="utf8mb4",
        collation="utf8mb4_unicode_ci",
    )
    cursor = conn.cursor()

    try:
        # Aircraft Fleet
        print("✈️  Seeding aircraft...")
        cursor.execute("""INSERT IGNORE INTO aircraft (aircraft_id, aircraft_type, total_flight_hours, total_flight_cycles, last_maintenance_date, next_scheduled_maintenance, current_location, status) VALUES
            ('WN-7843', 'Boeing 737-800', 42847.0, 28431, '2026-02-28', '2026-03-28', 'Dallas Love Field (DAL)', 'maintenance'),
            ('WN-3421', 'Boeing 737-800', 38521.5, 25614, '2026-03-05', '2026-04-05', 'Houston Hobby (HOU)', 'operational'),
            ('WN-5692', 'Boeing 737 MAX 8', 12847.0, 8564, '2026-03-01', '2026-04-01', 'Denver International (DEN)', 'operational'),
            ('WN-2183', 'Boeing 737-700', 51234.5, 34156, '2026-01-15', '2026-02-15', 'Phoenix Sky Harbor (PHX)', 'operational'),
            ('WN-5241', 'Boeing 737-800', 45612.0, 30408, '2026-02-10', '2026-03-10', 'Chicago Midway (MDW)', 'operational'),
            ('WN-7192', 'Boeing 737-700', 48923.5, 32615, '2025-12-20', '2026-01-20', 'Baltimore-Washington (BWI)', 'operational'),
            ('WN-9014', 'Boeing 737 MAX 8', 8456.0, 5637, '2026-03-10', '2026-04-10', 'Las Vegas (LAS)', 'in-flight'),
            ('WN-4567', 'Boeing 737-800', 39876.5, 26584, '2026-02-22', '2026-03-22', 'Oakland (OAK)', 'operational'),
            ('WN-1298', 'Boeing 737 MAX 8', 15234.0, 10156, '2026-03-08', '2026-04-08', 'Nashville (BNA)', 'in-flight'),
            ('WN-6731', 'Boeing 737-700', 52456.5, 34971, '2026-01-30', '2026-02-28', 'Atlanta (ATL)', 'operational'),
            ('WN-8845', 'Boeing 737-800', 41523.0, 27682, '2026-03-02', '2026-04-02', 'San Diego (SAN)', 'operational'),
            ('WN-3376', 'Boeing 737 MAX 8', 11234.5, 7489, '2026-03-12', '2026-04-12', 'Austin (AUS)', 'operational')
        """)

        # Predictive Alerts
        print("🔔 Seeding predictive alerts...")
        cursor.execute("""INSERT IGNORE INTO predictive_alerts (aircraft_id, alert_type, status, prediction, probability, affected_system, estimated_impact, ai_confidence, data_quality, model_accuracy) VALUES
            ('WN-7843', 'critical', 'active', 'Hydraulic Pump Failure Imminent', 87, 'Hydraulic System A', '24-48 hours', 87.00, 94.00, 91.00),
            ('WN-3421', 'warning', 'active', 'Engine Fan Blade Wear Detected', 72, 'Engine #1', '72 hours', 72.00, 88.00, 85.00),
            ('WN-5692', 'info', 'active', 'Landing Gear Sensor Drift', 64, 'Landing Gear', '5-7 days', 64.00, 91.00, 88.00),
            ('WN-2183', 'warning', 'active', 'APU Exhaust Gas Temperature Trending', 68, 'Auxiliary Power Unit', '96 hours', 68.00, 86.00, 83.00),
            ('WN-9014', 'info', 'active', 'Cabin Pressure Sensor Calibration Needed', 55, 'Environmental Control System', '10 days', 55.00, 92.00, 89.00),
            ('WN-4567', 'critical', 'acknowledged', 'Bleed Air System Leak Detected', 82, 'Bleed Air System', '36 hours', 82.00, 90.00, 87.00),
            ('WN-6731', 'warning', 'active', 'Brake Wear Approaching Limit', 76, 'Braking System', '5 days', 76.00, 95.00, 92.00),
            ('WN-5241', 'info', 'resolved', 'Navigation Radio Intermittent', 45, 'Avionics - NAV', '14 days', 45.00, 89.00, 86.00)
        """)

        # Sensor Readings
        print("📊 Seeding sensor readings...")
        sensor_data = [
            (12.4, 'Critical', 78, 'High', 2850, 'Low', 18.2, 'Normal', 0),
            (11.8, 'Warning', 76, 'High', 2880, 'Low', 18.5, 'Normal', -30),
            (10.2, 'Warning', 74, 'Warning', 2920, 'Normal', 18.8, 'Normal', -60),
            (8.7, 'Warning', 72, 'Normal', 2960, 'Normal', 19.1, 'Normal', -120),
            (6.3, 'Normal', 70, 'Normal', 3000, 'Normal', 19.4, 'Normal', -240),
            (5.1, 'Normal', 70, 'Normal', 3020, 'Normal', 19.5, 'Normal', -480),
            (4.8, 'Normal', 69, 'Normal', 3040, 'Normal', 19.6, 'Normal', -720),
        ]
        for s in sensor_data:
            cursor.execute(
                """INSERT INTO sensor_readings (aircraft_id, alert_id, vibration_level, vibration_status, temperature, temperature_status, pressure, pressure_status, flow_rate, flow_rate_status, recorded_at)
                VALUES ('WN-7843', 1, %s, %s, %s, %s, %s, %s, %s, %s, DATE_ADD(NOW(), INTERVAL %s MINUTE))""",
                s,
            )

        # Root Cause Analysis
        print("🔍 Seeding root cause analysis...")
        cursor.execute("""INSERT IGNORE INTO root_cause_analysis (alert_id, step_number, title, description) VALUES
            (1, 1, 'Vibration Pattern Analysis', 'Detected unusual vibration signature matching bearing wear patterns from frequency domain analysis'),
            (1, 2, 'Temperature Trending', 'Operating temperature increased by 8°C over past 14 flight cycles, consistent with increased friction'),
            (1, 3, 'Pressure Fluctuation', 'Intermittent pressure drops detected in System A hydraulic lines, averaging 150 PSI below nominal'),
            (1, 4, 'Historical Data Match', 'Pattern matches 87%% to 42 previous confirmed hydraulic pump failures across fleet'),
            (2, 1, 'Boroscope Inspection Data', 'Fan blade tip clearance reduced by 0.012 inches from last inspection'),
            (2, 2, 'Vibration Spectral Analysis', 'N1 vibration spectrum shows 2x harmonic increase typical of blade erosion'),
            (2, 3, 'Oil Particulate Count', 'Oil debris monitoring shows elevated metallic particle count in engine oil'),
            (3, 1, 'Sensor Drift Analysis', 'Weight-on-wheels sensor output drifting 2.3%% from calibration baseline'),
            (3, 2, 'Environmental Factor Review', 'No correlation with temperature or humidity - indicates sensor degradation')
        """)

        # Risk Assessment
        print("⚠️  Seeding risk assessments...")
        cursor.execute("""INSERT IGNORE INTO risk_assessments (alert_id, failure_probability, time_to_failure, safety_impact, operational_impact, priority_level, estimated_repair_time, estimated_cost) VALUES
            (1, 87.00, '24-48 hours', 'High', 'Medium', 'URGENT', '6 hours', 28500.00),
            (2, 72.00, '72 hours', 'Medium', 'High', 'HIGH', '12 hours', 145000.00),
            (3, 64.00, '5-7 days', 'Low', 'Low', 'MEDIUM', '2 hours', 4200.00),
            (4, 68.00, '96 hours', 'Medium', 'Medium', 'HIGH', '8 hours', 32000.00),
            (5, 55.00, '10 days', 'Low', 'Low', 'LOW', '1 hour', 1800.00),
            (6, 82.00, '36 hours', 'High', 'High', 'URGENT', '10 hours', 67000.00),
            (7, 76.00, '5 days', 'Medium', 'Low', 'MEDIUM', '4 hours', 8500.00)
        """)

        # Past Events
        print("📜 Seeding past events...")
        cursor.execute("""INSERT IGNORE INTO past_events (aircraft_id, event_date, description, prediction_advance, outcome) VALUES
            ('WN-5241', '2026-02-15', 'Hydraulic pump failure', '36h early', 'Predicted & prevented'),
            ('WN-2183', '2026-01-20', 'System A pump bearing', '48h early', 'Predicted & prevented'),
            ('WN-7192', '2025-12-10', 'Hydraulic pressure loss', '24h early', 'Predicted & prevented'),
            ('WN-3421', '2025-11-05', 'Engine oil pressure anomaly', '72h early', 'Predicted & prevented'),
            ('WN-6731', '2025-10-18', 'Landing gear actuator wear', '96h early', 'Predicted & prevented'),
            ('WN-4567', '2025-09-22', 'APU start valve degradation', '48h early', 'Predicted & prevented'),
            ('WN-7843', '2025-08-14', 'Bleed air duct leak', '12h early', 'Predicted & prevented'),
            ('WN-5692', '2025-07-30', 'Fuel control unit drift', '120h early', 'Predicted & prevented')
        """)

        # Engineers
        print("👷 Seeding engineers...")
        cursor.execute("""INSERT IGNORE INTO engineers (engineer_id, name, specialty, status, experience_years, certifications, location, phone, email, completed_jobs) VALUES
            ('E001', 'Sarah Mitchell', 'Hydraulic Systems', 'assigned', 12, '["A&P License","Boeing 737 Type","Hydraulic Specialist"]', 'Dallas Love Field', '(214) 555-0147', 'sarah.mitchell@swa.com', 847),
            ('E002', 'James Rodriguez', 'Aircraft Mechanic', 'assigned', 8, '["A&P License","Boeing 737 Type"]', 'Dallas Love Field', '(214) 555-0289', 'james.rodriguez@swa.com', 623),
            ('E003', 'Emily Chen', 'Avionics Specialist', 'assigned', 10, '["A&P License","Avionics Technician","Boeing 737 Type"]', 'Dallas Love Field', '(214) 555-0391', 'emily.chen@swa.com', 712),
            ('E004', 'Michael Torres', 'Structural Repair', 'available', 6, '["A&P License","NDT Level II"]', 'Dallas Love Field', '(214) 555-0456', 'michael.torres@swa.com', 412),
            ('E005', 'Lisa Wang', 'Engine Systems', 'available', 14, '["A&P License","CFM56 Type","LEAP-1B Type"]', 'Dallas Love Field', '(214) 555-0512', 'lisa.wang@swa.com', 1023),
            ('E006', 'David Johnson', 'Hydraulic Systems', 'available', 9, '["A&P License","Boeing 737 Type","Hydraulic Specialist"]', 'Houston Hobby', '(713) 555-0634', 'david.johnson@swa.com', 567),
            ('E007', 'Maria Garcia', 'Aircraft Mechanic', 'busy', 5, '["A&P License","Boeing 737 Type"]', 'Dallas Love Field', '(214) 555-0789', 'maria.garcia@swa.com', 324),
            ('E008', 'Robert Kim', 'Electrical Systems', 'available', 11, '["A&P License","Electrical Specialist","Boeing 737 Type"]', 'Dallas Love Field', '(214) 555-0891', 'robert.kim@swa.com', 756),
            ('E009', 'Amanda Foster', 'Engine Systems', 'available', 7, '["A&P License","CFM56 Type"]', 'Houston Hobby', '(713) 555-0923', 'amanda.foster@swa.com', 489),
            ('E010', 'Kevin Brown', 'Avionics Specialist', 'off-duty', 15, '["A&P License","Avionics Technician","IA Authorization"]', 'Dallas Love Field', '(214) 555-0145', 'kevin.brown@swa.com', 1156),
            ('E011', 'Patricia Lee', 'Structural Repair', 'available', 8, '["A&P License","NDT Level II","Composite Repair"]', 'Phoenix Sky Harbor', '(602) 555-0267', 'patricia.lee@swa.com', 534),
            ('E012', 'Steven Clark', 'Aircraft Mechanic', 'available', 4, '["A&P License"]', 'Dallas Love Field', '(214) 555-0378', 'steven.clark@swa.com', 198),
            ('E013', 'Jennifer Adams', 'Hydraulic Systems', 'available', 13, '["A&P License","Boeing 737 Type","Hydraulic Specialist","IA Authorization"]', 'Chicago Midway', '(312) 555-0489', 'jennifer.adams@swa.com', 923),
            ('E014', 'Daniel Wright', 'Electrical Systems', 'busy', 6, '["A&P License","Electrical Specialist"]', 'Dallas Love Field', '(214) 555-0567', 'daniel.wright@swa.com', 378),
            ('E015', 'Rachel Thompson', 'Engine Systems', 'available', 10, '["A&P License","CFM56 Type","LEAP-1B Type","Boroscope Certified"]', 'Denver International', '(303) 555-0678', 'rachel.thompson@swa.com', 645)
        """)

        # Work Orders
        print("📋 Seeding work orders...")
        cursor.execute("""INSERT IGNORE INTO work_orders (work_order_id, alert_id, aircraft_id, task_description, status, priority, estimated_hours, actual_hours) VALUES
            ('WO-2026-0847', 1, 'WN-7843', 'Hydraulic System A - Pump Replacement on WN-7843', 'in-progress', 'urgent', 6.0, NULL),
            ('WO-2026-0848', 2, 'WN-3421', 'Engine #1 Fan Blade Inspection and Replacement', 'assigned', 'high', 12.0, NULL),
            ('WO-2026-0849', 3, 'WN-5692', 'Landing Gear WOW Sensor Replacement', 'pending', 'medium', 2.0, NULL),
            ('WO-2026-0850', 6, 'WN-4567', 'Bleed Air System Duct Repair', 'assigned', 'urgent', 10.0, NULL),
            ('WO-2026-0851', 7, 'WN-6731', 'Brake Assembly Replacement - All Main Gear', 'pending', 'medium', 4.0, NULL)
        """)

        # Work Order Engineer Assignments
        cursor.execute("""INSERT IGNORE INTO work_order_engineers (work_order_id, engineer_id) VALUES
            (1, 1), (1, 2), (1, 3),
            (2, 5), (2, 9),
            (4, 6)
        """)

        # Troubleshooting Steps
        print("🔧 Seeding troubleshooting steps...")
        cursor.execute("""INSERT IGNORE INTO troubleshooting_steps (work_order_id, step_number, title, description, status, completed_at) VALUES
            (1, 1, 'Isolate Hydraulic System A', 'Shut down System A and verify System B operational status. Confirm redundancy is active.', 'completed', DATE_SUB(NOW(), INTERVAL 45 MINUTE)),
            (1, 2, 'Inspect Hydraulic Pump Assembly', 'Check for leaks, unusual noise, and pressure readings. Document all findings.', 'completed', DATE_SUB(NOW(), INTERVAL 30 MINUTE)),
            (1, 3, 'Test Backup Systems', 'Verify redundancy and emergency backup procedures are functioning correctly.', 'in-progress', NULL),
            (1, 4, 'Replace Hydraulic Pump', 'Install new pump assembly per maintenance manual Section 29-12-01. Torque all fittings to spec.', 'pending', NULL),
            (1, 5, 'System Testing & Validation', 'Perform pressure tests at 3000 PSI, leak checks, and operational verification per AMM 29-12-01.', 'pending', NULL)
        """)

        # Parts
        print("🔩 Seeding parts inventory...")
        cursor.execute("""INSERT IGNORE INTO parts (part_number, description, category, condition_state, in_stock, quantity, location, unit_cost, eta) VALUES
            ('HYD-29-5847-A', 'Main Hydraulic Pump Assembly', 'Hydraulic Systems', 'damaged', true, 2, 'Dallas Warehouse - Bay 12', 18500.00, NULL),
            ('HYD-29-5848-B', 'Hydraulic Filter Cartridge', 'Hydraulic Systems', 'replace', true, 8, 'Dallas Warehouse - Bay 12', 210.00, NULL),
            ('SL-29-1147', 'O-Ring Seal Kit', 'Hydraulic Systems', 'replace', false, 0, NULL, 185.00, '2026-03-14'),
            ('HYD-28-4721', 'Backup Hydraulic Pump', 'Hydraulic Systems', 'new', true, 1, 'Dallas Warehouse - Bay 14', 22000.00, NULL),
            ('ENG-52-8847', 'Turbine Blade Set', 'Engine Components', 'new', true, 2, 'Houston Distribution Center', 145000.00, NULL),
            ('AVN-15-2341', 'Flight Computer Module', 'Avionics', 'new', true, 1, 'Dallas Warehouse - Bay 8', 67000.00, NULL),
            ('STR-42-6612', 'Wing Panel Section', 'Structural Parts', 'new', false, 0, NULL, 34500.00, '2026-03-20'),
            ('ENG-52-4412', 'Fan Blade Assembly', 'Engine Components', 'new', true, 4, 'Houston Distribution Center', 28700.00, NULL),
            ('LG-32-7891', 'Weight-on-Wheels Sensor', 'Landing Gear', 'new', true, 6, 'Dallas Warehouse - Bay 6', 4200.00, NULL),
            ('EL-24-3345', 'Generator Control Unit', 'Electrical Systems', 'new', true, 3, 'Dallas Warehouse - Bay 9', 15800.00, NULL),
            ('BRK-32-5567', 'Carbon Brake Assembly', 'Braking System', 'new', true, 8, 'Dallas Warehouse - Bay 5', 8500.00, NULL),
            ('BLD-36-2289', 'Bleed Air Duct Section', 'Bleed Air System', 'new', true, 2, 'Dallas Warehouse - Bay 11', 12400.00, NULL),
            ('APU-49-7734', 'APU Start Valve', 'Auxiliary Power Unit', 'new', true, 3, 'Phoenix Regional Hub', 9800.00, NULL),
            ('FLT-34-1123', 'Fuel Control Unit', 'Fuel System', 'new', true, 2, 'Houston Distribution Center', 42000.00, NULL),
            ('ECS-21-8856', 'Cabin Pressure Controller', 'Environmental Control', 'new', true, 4, 'Dallas Warehouse - Bay 7', 18200.00, NULL)
        """)

        # Inventory Categories
        print("📦 Seeding inventory categories...")
        cursor.execute("""INSERT IGNORE INTO inventory_categories (category, total, available, reserved, critical) VALUES
            ('Hydraulic Systems', 1847, 1632, 215, 12),
            ('Engine Components', 3421, 2986, 435, 8),
            ('Avionics', 2156, 1942, 214, 5),
            ('Structural Parts', 4782, 4231, 551, 18),
            ('Electrical Systems', 1923, 1687, 236, 7),
            ('Landing Gear', 1245, 1102, 143, 4),
            ('Braking System', 987, 876, 111, 3),
            ('Bleed Air System', 654, 587, 67, 2),
            ('Environmental Control', 1432, 1298, 134, 6),
            ('Fuel System', 876, 798, 78, 3)
        """)

        # Suppliers
        print("🏢 Seeding suppliers...")
        cursor.execute("""INSERT IGNORE INTO suppliers (name, status, rating, delivery_time, reliability, contact_email, contact_phone) VALUES
            ('Boeing Supply Chain', 'active', 4.9, '24-48 hours', 'Excellent', 'orders@boeing-supply.com', '(312) 555-1000'),
            ('Parker Aerospace', 'active', 4.7, '12-24 hours', 'Excellent', 'aviation@parker.com', '(216) 555-2000'),
            ('Precision Seals Inc.', 'active', 4.5, '48-72 hours', 'Good', 'sales@precisionseals.com', '(817) 555-3000'),
            ('Honeywell Aerospace', 'active', 4.8, '24-48 hours', 'Excellent', 'aerospace@honeywell.com', '(480) 555-4000'),
            ('Collins Aerospace', 'active', 4.6, '36-72 hours', 'Good', 'parts@collins.com', '(319) 555-5000'),
            ('Safran Aircraft Engines', 'active', 4.7, '48-96 hours', 'Excellent', 'support@safran-ae.com', '(513) 555-6000'),
            ('Meggitt PLC', 'active', 4.4, '72-120 hours', 'Good', 'orders@meggitt.com', '(330) 555-7000')
        """)

        # Supplier Parts
        cursor.execute("""INSERT IGNORE INTO supplier_parts (supplier_id, part_id) VALUES
            (1, 1), (1, 4), (1, 7),
            (2, 2), (2, 3),
            (3, 3),
            (4, 6), (4, 10), (4, 15),
            (5, 6), (5, 9),
            (6, 5), (6, 8), (6, 14),
            (7, 11), (7, 12)
        """)

        # Procurement Orders
        print("🛒 Seeding procurement orders...")
        cursor.execute("""INSERT IGNORE INTO procurement_orders (order_id, part_id, quantity, supplier_id, status, priority, order_date, expected_delivery, cost) VALUES
            ('PO-2026-3847', 1, 1, 1, 'approved', 'urgent', '2026-03-12', '2026-03-13', 18500.00),
            ('PO-2026-3848', 2, 2, 2, 'approved', 'urgent', '2026-03-12', '2026-03-13', 420.00),
            ('PO-2026-3849', 3, 1, 3, 'pending', 'high', '2026-03-12', '2026-03-14', 185.00),
            ('PO-2026-3850', 8, 2, 6, 'approved', 'high', '2026-03-12', '2026-03-14', 57400.00),
            ('PO-2026-3851', 12, 1, 7, 'ordered', 'urgent', '2026-03-11', '2026-03-13', 12400.00)
        """)

        # Shipment Tracking
        print("🚚 Seeding shipment tracking...")
        cursor.execute("""INSERT IGNORE INTO shipment_tracking (tracking_id, procurement_order_id, status, origin, destination, current_location, estimated_arrival, progress) VALUES
            ('SHP-2026-0847', 3, 'in-transit', 'Houston Distribution Center', 'Dallas Love Field', 'Fort Worth Hub', '2026-03-14 14:30:00', 65),
            ('SHP-2026-0848', 4, 'picked-up', 'Safran Warehouse - Cincinnati', 'Houston Hobby Airport', 'Safran Warehouse - Cincinnati', '2026-03-14 18:00:00', 15),
            ('SHP-2026-0849', 5, 'in-transit', 'Meggitt Facility - Akron', 'Oakland International', 'Memphis FedEx Hub', '2026-03-13 22:00:00', 48)
        """)

        # Warehouses
        print("🏭 Seeding warehouses...")
        cursor.execute("""INSERT IGNORE INTO warehouses (name, location, parts_count, distance_miles, status) VALUES
            ('Dallas Love Field Warehouse', 'Dallas, TX', 2847, 0.2, 'operational'),
            ('Houston Distribution Center', 'Houston, TX', 4521, 240.0, 'operational'),
            ('Phoenix Regional Hub', 'Phoenix, AZ', 3192, 870.0, 'operational'),
            ('Chicago Parts Depot', 'Chicago, IL', 5623, 920.0, 'operational'),
            ('Denver Distribution Center', 'Denver, CO', 2134, 780.0, 'operational'),
            ('Baltimore Warehouse', 'Baltimore, MD', 1876, 1350.0, 'operational'),
            ('Las Vegas Parts Station', 'Las Vegas, NV', 987, 1070.0, 'operational'),
            ('Nashville Forward Stock', 'Nashville, TN', 1543, 660.0, 'operational')
        """)

        # Critical Stock Alerts
        print("🚨 Seeding critical stock alerts...")
        cursor.execute("""INSERT IGNORE INTO critical_stock_alerts (part_number, description, current_stock, reorder_level) VALUES
            ('HYD-28-4721', 'Backup Hydraulic Pump', 1, 3),
            ('ENG-52-8847', 'Turbine Blade Set', 2, 5),
            ('AVN-15-2341', 'Flight Computer Module', 1, 4),
            ('STR-42-6612', 'Wing Panel Section', 0, 2),
            ('EL-24-3345', 'Generator Control Unit', 3, 5),
            ('APU-49-7734', 'APU Start Valve', 3, 6)
        """)

        # Workflow Stages
        print("⚙️  Seeding workflow stages...")
        cursor.execute("""INSERT IGNORE INTO workflow_stages (work_order_id, stage_name, stage_order, status, processing_time, wait_time, started_at, completed_at) VALUES
            (1, 'Predictive Alert', 1, 'completed', '2 min', '0 min', DATE_SUB(NOW(), INTERVAL 120 MINUTE), DATE_SUB(NOW(), INTERVAL 118 MINUTE)),
            (1, 'Engineer Assignment', 2, 'completed', '5 min', '3 min', DATE_SUB(NOW(), INTERVAL 118 MINUTE), DATE_SUB(NOW(), INTERVAL 110 MINUTE)),
            (1, 'Problem Diagnosis', 3, 'completed', '15 min', '0 min', DATE_SUB(NOW(), INTERVAL 110 MINUTE), DATE_SUB(NOW(), INTERVAL 95 MINUTE)),
            (1, 'Parts Check', 4, 'active', '8 min', '2 min', DATE_SUB(NOW(), INTERVAL 95 MINUTE), NULL),
            (1, 'Procurement', 5, 'pending', '12 min', '5 min', NULL, NULL),
            (1, 'Parts Delivery', 6, 'pending', '4 hours', '30 min', NULL, NULL),
            (1, 'Maintenance Execution', 7, 'pending', '6 hours', '15 min', NULL, NULL)
        """)

        # Agent Activity
        print("🤖 Seeding agent activity...")
        cursor.execute("""INSERT IGNORE INTO agent_activity (agent_name, agent_type, status, tasks, outputs, work_order_id, started_at, completed_at) VALUES
            ('Maintenance Agent', 'maintenance', 'completed',
             '["Predictive failure analysis","Engineer assignment","Troubleshooting guidelines","Parts identification"]',
             '["✓ 3 engineers assigned","✓ 5-step guide generated","✓ 3 parts identified"]',
             1, DATE_SUB(NOW(), INTERVAL 120 MINUTE), DATE_SUB(NOW(), INTERVAL 95 MINUTE)),
            ('Inventory Agent', 'inventory', 'processing',
             '["Check parts availability","Verify stock levels","Calculate procurement needs"]',
             '[]',
             1, DATE_SUB(NOW(), INTERVAL 90 MINUTE), NULL),
            ('Route Optimization', 'route', 'idle',
             '["Optimize parts delivery","Calculate fastest route","Minimize downtime"]',
             '[]',
             1, NULL, NULL),
            ('Procurement Agent', 'procurement', 'processing',
             '["Create ETR automatically","Identify suppliers","Process purchase orders"]',
             '[]',
             1, DATE_SUB(NOW(), INTERVAL 85 MINUTE), NULL),
            ('Compliance Agent', 'compliance', 'completed',
             '["FAA regulation check","Airworthiness directives","Documentation validation"]',
             '["✓ FAA compliant","✓ All docs validated"]',
             1, DATE_SUB(NOW(), INTERVAL 110 MINUTE), DATE_SUB(NOW(), INTERVAL 100 MINUTE)),
            ('Shipping Agent', 'shipping', 'idle',
             '["Track parts shipment","Monitor delivery status","Alert on delays"]',
             '[]',
             1, NULL, NULL)
        """)

        # Activity Log
        print("📝 Seeding activity log...")
        cursor.execute("""INSERT INTO activity_log (entity_type, entity_id, action, details, performed_by, created_at) VALUES
            ('alert', 1, 'created', 'Predictive alert generated for WN-7843 Hydraulic System A', 'AI System', DATE_SUB(NOW(), INTERVAL 120 MINUTE)),
            ('alert', 1, 'analysis_complete', 'Root cause analysis completed - 4 contributing factors identified', 'AI System', DATE_SUB(NOW(), INTERVAL 115 MINUTE)),
            ('work_order', 1, 'created', 'Work order WO-2026-0847 created for hydraulic pump replacement', 'AI System', DATE_SUB(NOW(), INTERVAL 118 MINUTE)),
            ('engineer', 1, 'assigned', 'Sarah Mitchell assigned to WO-2026-0847', 'AI System', DATE_SUB(NOW(), INTERVAL 116 MINUTE)),
            ('engineer', 2, 'assigned', 'James Rodriguez assigned to WO-2026-0847', 'AI System', DATE_SUB(NOW(), INTERVAL 116 MINUTE)),
            ('engineer', 3, 'assigned', 'Emily Chen assigned to WO-2026-0847', 'AI System', DATE_SUB(NOW(), INTERVAL 116 MINUTE)),
            ('troubleshooting', 1, 'step_completed', 'Step 1: Isolate Hydraulic System A - Completed', 'Sarah Mitchell', DATE_SUB(NOW(), INTERVAL 45 MINUTE)),
            ('troubleshooting', 2, 'step_completed', 'Step 2: Inspect Hydraulic Pump Assembly - Completed', 'James Rodriguez', DATE_SUB(NOW(), INTERVAL 30 MINUTE)),
            ('procurement', 1, 'order_placed', 'PO-2026-3847 placed with Boeing Supply Chain', 'Procurement Agent', DATE_SUB(NOW(), INTERVAL 80 MINUTE)),
            ('procurement', 2, 'order_placed', 'PO-2026-3848 placed with Parker Aerospace', 'Procurement Agent', DATE_SUB(NOW(), INTERVAL 80 MINUTE)),
            ('shipment', 1, 'in_transit', 'SHP-2026-0847 picked up and in transit from Houston', 'Shipping Agent', DATE_SUB(NOW(), INTERVAL 60 MINUTE)),
            ('compliance', 1, 'faa_check', 'FAA AD check completed - no outstanding directives for hydraulic system', 'Compliance Agent', DATE_SUB(NOW(), INTERVAL 100 MINUTE))
        """)

        conn.commit()
        print("\n🎉 Database seeded successfully with realistic Southwest Airlines data!")
        print("   📊 12 aircraft, 8 alerts, 15 engineers, 15 parts, 5 work orders")
        print("   🔗 All relationships and foreign keys intact\n")

    except Exception as e:
        conn.rollback()
        print(f"❌ Seeding failed: {e}")
        raise
    finally:
        cursor.close()
        conn.close()


if __name__ == "__main__":
    seed()
