"""Database Migration - Creates all 21 tables"""

from config import config
import mysql.connector


def migrate():
    print("🚀 Starting database migration...")
    print(f"📦 Creating database: {config['db']['database']}")

    conn = mysql.connector.connect(
        host=config["db"]["host"],
        port=config["db"]["port"],
        user=config["db"]["user"],
        password=config["db"]["password"],
        charset="utf8mb4",
        collation="utf8mb4_unicode_ci",
    )
    cursor = conn.cursor()

    cursor.execute(
        f"CREATE DATABASE IF NOT EXISTS `{config['db']['database']}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
    )
    cursor.execute(f"USE `{config['db']['database']}`")
    print("✅ Database created")

    tables = [
        # Aircraft
        """CREATE TABLE IF NOT EXISTS aircraft (
            id INT AUTO_INCREMENT PRIMARY KEY,
            aircraft_id VARCHAR(20) NOT NULL UNIQUE,
            aircraft_type VARCHAR(50) NOT NULL,
            total_flight_hours DECIMAL(10,1) NOT NULL DEFAULT 0,
            total_flight_cycles INT NOT NULL DEFAULT 0,
            last_maintenance_date DATE,
            next_scheduled_maintenance DATE,
            current_location VARCHAR(100),
            status ENUM('operational','maintenance','grounded','in-flight') DEFAULT 'operational',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_aircraft_status (status),
            INDEX idx_aircraft_location (current_location)
        ) ENGINE=InnoDB""",

        # Predictive Alerts
        """CREATE TABLE IF NOT EXISTS predictive_alerts (
            id INT AUTO_INCREMENT PRIMARY KEY,
            aircraft_id VARCHAR(20) NOT NULL,
            alert_type ENUM('critical','warning','info') NOT NULL,
            status ENUM('active','acknowledged','resolved','false-positive') DEFAULT 'active',
            prediction VARCHAR(255) NOT NULL,
            probability INT NOT NULL DEFAULT 0,
            affected_system VARCHAR(100) NOT NULL,
            estimated_impact VARCHAR(100),
            ai_confidence DECIMAL(5,2) DEFAULT 0,
            data_quality DECIMAL(5,2) DEFAULT 0,
            model_accuracy DECIMAL(5,2) DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (aircraft_id) REFERENCES aircraft(aircraft_id) ON DELETE CASCADE,
            INDEX idx_alert_type (alert_type),
            INDEX idx_alert_status (status),
            INDEX idx_alert_aircraft (aircraft_id)
        ) ENGINE=InnoDB""",

        # Sensor Readings
        """CREATE TABLE IF NOT EXISTS sensor_readings (
            id INT AUTO_INCREMENT PRIMARY KEY,
            aircraft_id VARCHAR(20) NOT NULL,
            alert_id INT,
            vibration_level DECIMAL(6,2),
            vibration_status VARCHAR(20),
            temperature DECIMAL(6,2),
            temperature_status VARCHAR(20),
            pressure DECIMAL(8,2),
            pressure_status VARCHAR(20),
            flow_rate DECIMAL(6,2),
            flow_rate_status VARCHAR(20),
            recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (aircraft_id) REFERENCES aircraft(aircraft_id) ON DELETE CASCADE,
            FOREIGN KEY (alert_id) REFERENCES predictive_alerts(id) ON DELETE SET NULL,
            INDEX idx_sensor_aircraft (aircraft_id),
            INDEX idx_sensor_time (recorded_at)
        ) ENGINE=InnoDB""",

        # Root Cause Analysis
        """CREATE TABLE IF NOT EXISTS root_cause_analysis (
            id INT AUTO_INCREMENT PRIMARY KEY,
            alert_id INT NOT NULL,
            step_number INT NOT NULL,
            title VARCHAR(200) NOT NULL,
            description TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (alert_id) REFERENCES predictive_alerts(id) ON DELETE CASCADE
        ) ENGINE=InnoDB""",

        # Risk Assessment
        """CREATE TABLE IF NOT EXISTS risk_assessments (
            id INT AUTO_INCREMENT PRIMARY KEY,
            alert_id INT NOT NULL,
            failure_probability DECIMAL(5,2) NOT NULL,
            time_to_failure VARCHAR(50),
            safety_impact VARCHAR(20),
            operational_impact VARCHAR(20),
            priority_level VARCHAR(20),
            estimated_repair_time VARCHAR(50),
            estimated_cost DECIMAL(12,2),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (alert_id) REFERENCES predictive_alerts(id) ON DELETE CASCADE
        ) ENGINE=InnoDB""",

        # Past Events
        """CREATE TABLE IF NOT EXISTS past_events (
            id INT AUTO_INCREMENT PRIMARY KEY,
            aircraft_id VARCHAR(20) NOT NULL,
            event_date DATE NOT NULL,
            description VARCHAR(255),
            prediction_advance VARCHAR(50),
            outcome VARCHAR(100),
            FOREIGN KEY (aircraft_id) REFERENCES aircraft(aircraft_id) ON DELETE CASCADE
        ) ENGINE=InnoDB""",

        # Engineers
        """CREATE TABLE IF NOT EXISTS engineers (
            id INT AUTO_INCREMENT PRIMARY KEY,
            engineer_id VARCHAR(10) NOT NULL UNIQUE,
            name VARCHAR(100) NOT NULL,
            specialty VARCHAR(100),
            status ENUM('available','assigned','busy','off-duty') DEFAULT 'available',
            experience_years INT DEFAULT 0,
            certifications JSON,
            location VARCHAR(100),
            phone VARCHAR(20),
            email VARCHAR(100),
            completed_jobs INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_eng_status (status),
            INDEX idx_eng_specialty (specialty)
        ) ENGINE=InnoDB""",

        # Work Orders
        """CREATE TABLE IF NOT EXISTS work_orders (
            id INT AUTO_INCREMENT PRIMARY KEY,
            work_order_id VARCHAR(30) NOT NULL UNIQUE,
            alert_id INT,
            aircraft_id VARCHAR(20) NOT NULL,
            task_description VARCHAR(255),
            status ENUM('pending','assigned','in-progress','completed','cancelled') DEFAULT 'pending',
            priority VARCHAR(20) DEFAULT 'normal',
            estimated_hours DECIMAL(5,1),
            actual_hours DECIMAL(5,1),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (alert_id) REFERENCES predictive_alerts(id) ON DELETE SET NULL,
            FOREIGN KEY (aircraft_id) REFERENCES aircraft(aircraft_id) ON DELETE CASCADE,
            INDEX idx_wo_status (status),
            INDEX idx_wo_priority (priority)
        ) ENGINE=InnoDB""",

        # Work Order Engineer Assignments
        """CREATE TABLE IF NOT EXISTS work_order_engineers (
            id INT AUTO_INCREMENT PRIMARY KEY,
            work_order_id INT NOT NULL,
            engineer_id INT NOT NULL,
            assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (work_order_id) REFERENCES work_orders(id) ON DELETE CASCADE,
            FOREIGN KEY (engineer_id) REFERENCES engineers(id) ON DELETE CASCADE,
            UNIQUE KEY uq_wo_eng (work_order_id, engineer_id)
        ) ENGINE=InnoDB""",

        # Troubleshooting Steps
        """CREATE TABLE IF NOT EXISTS troubleshooting_steps (
            id INT AUTO_INCREMENT PRIMARY KEY,
            work_order_id INT NOT NULL,
            step_number INT NOT NULL,
            title VARCHAR(200) NOT NULL,
            description TEXT,
            status ENUM('pending','in-progress','completed') DEFAULT 'pending',
            completed_at TIMESTAMP NULL,
            FOREIGN KEY (work_order_id) REFERENCES work_orders(id) ON DELETE CASCADE
        ) ENGINE=InnoDB""",

        # Parts
        """CREATE TABLE IF NOT EXISTS parts (
            id INT AUTO_INCREMENT PRIMARY KEY,
            part_number VARCHAR(30) NOT NULL UNIQUE,
            description VARCHAR(255),
            category VARCHAR(100),
            condition_state ENUM('damaged','replace','serviceable','new') DEFAULT 'new',
            in_stock BOOLEAN DEFAULT TRUE,
            quantity INT DEFAULT 0,
            location VARCHAR(150),
            unit_cost DECIMAL(12,2) DEFAULT 0,
            eta DATE NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_part_category (category),
            INDEX idx_part_stock (in_stock)
        ) ENGINE=InnoDB""",

        # Inventory Categories
        """CREATE TABLE IF NOT EXISTS inventory_categories (
            id INT AUTO_INCREMENT PRIMARY KEY,
            category VARCHAR(100) NOT NULL UNIQUE,
            total INT DEFAULT 0,
            available INT DEFAULT 0,
            reserved INT DEFAULT 0,
            critical INT DEFAULT 0,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB""",

        # Suppliers
        """CREATE TABLE IF NOT EXISTS suppliers (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(150) NOT NULL,
            status VARCHAR(20) DEFAULT 'active',
            rating DECIMAL(3,1) DEFAULT 0,
            delivery_time VARCHAR(50),
            reliability VARCHAR(20),
            contact_email VARCHAR(100),
            contact_phone VARCHAR(20),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB""",

        # Supplier Parts
        """CREATE TABLE IF NOT EXISTS supplier_parts (
            id INT AUTO_INCREMENT PRIMARY KEY,
            supplier_id INT NOT NULL,
            part_id INT NOT NULL,
            FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE CASCADE,
            FOREIGN KEY (part_id) REFERENCES parts(id) ON DELETE CASCADE,
            UNIQUE KEY uq_sup_part (supplier_id, part_id)
        ) ENGINE=InnoDB""",

        # Procurement Orders
        """CREATE TABLE IF NOT EXISTS procurement_orders (
            id INT AUTO_INCREMENT PRIMARY KEY,
            order_id VARCHAR(30) NOT NULL UNIQUE,
            part_id INT NOT NULL,
            quantity INT DEFAULT 1,
            supplier_id INT NOT NULL,
            status ENUM('pending','approved','ordered','shipped','delivered','cancelled') DEFAULT 'pending',
            priority VARCHAR(20) DEFAULT 'normal',
            order_date DATE,
            expected_delivery DATE,
            cost DECIMAL(12,2),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (part_id) REFERENCES parts(id) ON DELETE CASCADE,
            FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE CASCADE,
            INDEX idx_po_status (status)
        ) ENGINE=InnoDB""",

        # Shipment Tracking
        """CREATE TABLE IF NOT EXISTS shipment_tracking (
            id INT AUTO_INCREMENT PRIMARY KEY,
            tracking_id VARCHAR(30) NOT NULL UNIQUE,
            procurement_order_id INT NOT NULL,
            status ENUM('pending','picked-up','in-transit','out-for-delivery','delivered') DEFAULT 'pending',
            origin VARCHAR(150),
            destination VARCHAR(150),
            current_location VARCHAR(150),
            estimated_arrival DATETIME,
            progress INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (procurement_order_id) REFERENCES procurement_orders(id) ON DELETE CASCADE
        ) ENGINE=InnoDB""",

        # Warehouses
        """CREATE TABLE IF NOT EXISTS warehouses (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(150) NOT NULL,
            location VARCHAR(150),
            parts_count INT DEFAULT 0,
            distance_miles DECIMAL(8,1) DEFAULT 0,
            status VARCHAR(20) DEFAULT 'operational'
        ) ENGINE=InnoDB""",

        # Critical Stock Alerts
        """CREATE TABLE IF NOT EXISTS critical_stock_alerts (
            id INT AUTO_INCREMENT PRIMARY KEY,
            part_number VARCHAR(30) NOT NULL,
            description VARCHAR(255),
            current_stock INT DEFAULT 0,
            reorder_level INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB""",

        # Workflow Stages
        """CREATE TABLE IF NOT EXISTS workflow_stages (
            id INT AUTO_INCREMENT PRIMARY KEY,
            work_order_id INT NOT NULL,
            stage_name VARCHAR(100) NOT NULL,
            stage_order INT NOT NULL,
            status ENUM('pending','active','completed') DEFAULT 'pending',
            processing_time VARCHAR(30),
            wait_time VARCHAR(30),
            started_at TIMESTAMP NULL,
            completed_at TIMESTAMP NULL,
            FOREIGN KEY (work_order_id) REFERENCES work_orders(id) ON DELETE CASCADE
        ) ENGINE=InnoDB""",

        # Agent Activity
        """CREATE TABLE IF NOT EXISTS agent_activity (
            id INT AUTO_INCREMENT PRIMARY KEY,
            agent_name VARCHAR(50) NOT NULL,
            agent_type VARCHAR(50) NOT NULL,
            status ENUM('idle','processing','completed','error') DEFAULT 'idle',
            tasks JSON,
            outputs JSON,
            work_order_id INT,
            started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            completed_at TIMESTAMP NULL,
            FOREIGN KEY (work_order_id) REFERENCES work_orders(id) ON DELETE SET NULL,
            INDEX idx_agent_status (status)
        ) ENGINE=InnoDB""",

        # Activity Log
        """CREATE TABLE IF NOT EXISTS activity_log (
            id INT AUTO_INCREMENT PRIMARY KEY,
            entity_type VARCHAR(50) NOT NULL,
            entity_id INT NOT NULL,
            action VARCHAR(50) NOT NULL,
            details TEXT,
            performed_by VARCHAR(100),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_log_entity (entity_type, entity_id),
            INDEX idx_log_time (created_at)
        ) ENGINE=InnoDB""",
    ]

    for sql in tables:
        import re
        match = re.search(r"CREATE TABLE IF NOT EXISTS (\w+)", sql)
        table_name = match.group(1) if match else "unknown"
        try:
            cursor.execute(sql)
            print(f"  ✅ Table \"{table_name}\" created")
        except Exception as e:
            print(f"  ❌ Failed to create \"{table_name}\": {e}")

    conn.commit()
    cursor.close()
    conn.close()
    print("\n🎉 Migration complete!")


if __name__ == "__main__":
    migrate()
