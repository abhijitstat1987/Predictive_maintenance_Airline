// ─── Type Definitions for Southwest Predictive Maintenance ───

// ─── Aircraft ───
export interface Aircraft {
  id: number;
  aircraft_id: string;
  aircraft_type: string;
  total_flight_hours: number;
  total_flight_cycles: number;
  last_maintenance_date: string;
  next_scheduled_maintenance: string;
  current_location: string;
  status: 'operational' | 'maintenance' | 'grounded' | 'in-flight';
  created_at: string;
  updated_at: string;
}

// ─── Predictive Alerts ───
export type AlertType = 'critical' | 'warning' | 'info';
export type AlertStatus = 'active' | 'acknowledged' | 'resolved' | 'false-positive';

export interface PredictiveAlert {
  id: number;
  aircraft_id: string;
  alert_type: AlertType;
  status: AlertStatus;
  prediction: string;
  probability: number;
  affected_system: string;
  estimated_impact: string;
  ai_confidence: number;
  data_quality: number;
  model_accuracy: number;
  created_at: string;
  updated_at: string;
}

// ─── Sensor Readings ───
export interface SensorReading {
  id: number;
  aircraft_id: string;
  alert_id: number;
  vibration_level: number;
  vibration_status: string;
  temperature: number;
  temperature_status: string;
  pressure: number;
  pressure_status: string;
  flow_rate: number;
  flow_rate_status: string;
  recorded_at: string;
}

// ─── Root Cause Analysis ───
export interface RootCauseAnalysis {
  id: number;
  alert_id: number;
  step_number: number;
  title: string;
  description: string;
  created_at: string;
}

// ─── Risk Assessment ───
export interface RiskAssessment {
  id: number;
  alert_id: number;
  failure_probability: number;
  time_to_failure: string;
  safety_impact: string;
  operational_impact: string;
  priority_level: string;
  estimated_repair_time: string;
  estimated_cost: number;
  created_at: string;
}

// ─── Engineers ───
export type EngineerStatus = 'available' | 'assigned' | 'busy' | 'off-duty';

export interface Engineer {
  id: number;
  engineer_id: string;
  name: string;
  specialty: string;
  status: EngineerStatus;
  experience_years: number;
  certifications: string;
  location: string;
  phone: string;
  email: string;
  completed_jobs: number;
  created_at: string;
  updated_at: string;
}

// ─── Work Orders ───
export type WorkOrderStatus = 'pending' | 'assigned' | 'in-progress' | 'completed' | 'cancelled';

export interface WorkOrder {
  id: number;
  work_order_id: string;
  alert_id: number;
  aircraft_id: string;
  task_description: string;
  status: WorkOrderStatus;
  priority: string;
  estimated_hours: number;
  actual_hours: number | null;
  created_at: string;
  updated_at: string;
}

// ─── Troubleshooting Steps ───
export type StepStatus = 'pending' | 'in-progress' | 'completed';

export interface TroubleshootingStep {
  id: number;
  work_order_id: number;
  step_number: number;
  title: string;
  description: string;
  status: StepStatus;
  completed_at: string | null;
}

// ─── Parts ───
export type PartCondition = 'damaged' | 'replace' | 'serviceable' | 'new';

export interface Part {
  id: number;
  part_number: string;
  description: string;
  category: string;
  condition: PartCondition;
  in_stock: boolean;
  quantity: number;
  location: string | null;
  unit_cost: number;
  eta: string | null;
  created_at: string;
  updated_at: string;
}

// ─── Inventory Categories ───
export interface InventoryCategory {
  id: number;
  category: string;
  total: number;
  available: number;
  reserved: number;
  critical: number;
  updated_at: string;
}

// ─── Suppliers ───
export interface Supplier {
  id: number;
  name: string;
  status: string;
  rating: number;
  delivery_time: string;
  reliability: string;
  contact_email: string;
  contact_phone: string;
  created_at: string;
}

// ─── Procurement Orders ───
export type ProcurementStatus = 'pending' | 'approved' | 'ordered' | 'shipped' | 'delivered' | 'cancelled';

export interface ProcurementOrder {
  id: number;
  order_id: string;
  part_id: number;
  part_number: string;
  description: string;
  quantity: number;
  supplier_id: number;
  supplier_name: string;
  status: ProcurementStatus;
  priority: string;
  order_date: string;
  expected_delivery: string;
  cost: number;
  created_at: string;
  updated_at: string;
}

// ─── Shipment Tracking ───
export type ShipmentStatus = 'pending' | 'picked-up' | 'in-transit' | 'out-for-delivery' | 'delivered';

export interface ShipmentTracking {
  id: number;
  tracking_id: string;
  procurement_order_id: number;
  part_number: string;
  description: string;
  status: ShipmentStatus;
  origin: string;
  destination: string;
  current_location: string;
  estimated_arrival: string;
  progress: number;
  created_at: string;
  updated_at: string;
}

// ─── Warehouses ───
export interface Warehouse {
  id: number;
  name: string;
  location: string;
  parts_count: number;
  distance_miles: number;
  status: string;
}

// ─── Workflow Stages ───
export type WorkflowStageStatus = 'pending' | 'active' | 'completed';

export interface WorkflowStage {
  id: number;
  work_order_id: number;
  stage_name: string;
  stage_order: number;
  status: WorkflowStageStatus;
  processing_time: string;
  wait_time: string;
  started_at: string | null;
  completed_at: string | null;
}

// ─── Agent Activity ───
export type AgentActivityStatus = 'idle' | 'processing' | 'completed' | 'error';

export interface AgentActivity {
  id: number;
  agent_name: string;
  agent_type: string;
  status: AgentActivityStatus;
  tasks: string;
  outputs: string;
  work_order_id: number | null;
  started_at: string;
  completed_at: string | null;
}

// ─── Past Events ───
export interface PastEvent {
  id: number;
  aircraft_id: string;
  event_date: string;
  description: string;
  prediction_advance: string;
  outcome: string;
}

// ─── Critical Stock Alert ───
export interface CriticalStockAlert {
  id: number;
  part_number: string;
  description: string;
  current_stock: number;
  reorder_level: number;
  created_at: string;
}

// ─── Dashboard Stats ───
export interface DashboardStats {
  total_aircraft: number;
  active_alerts: number;
  in_maintenance: number;
  available_engineers: number;
  parts_in_transit: number;
  active_work_orders: number;
}
