export interface DefectRecord {
  id: string;
  inspection_id: string;
  defect_type: 'missing_hole' | 'mouse_bite' | 'open_circuit' | 'short' | 'spur' | 'spurious_copper';
  severity: 'low' | 'medium' | 'high';
  action: 'accept' | 'rework' | 'reject' | 'manual_review';
  confidence: number;
  bbox_x1: number;
  bbox_y1: number;
  bbox_x2: number;
  bbox_y2: number;
  explanation: string;
  cause_hypothesis: string | null;
  created_at: string;
}

export interface Inspection {
  id: string;
  image_filename: string;
  image_path: string;
  status: 'pending' | 'completed' | 'reviewed' | 'flagged';
  overall_severity: 'low' | 'medium' | 'high' | 'critical' | null;
  overall_action: 'accept' | 'rework' | 'reject' | 'manual_review' | null;
  total_defects: number;
  inference_time_ms: number | null;
  operator_name: string | null;
  batch_id: string | null;
  line_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  defect_records: DefectRecord[];
}

export interface InspectionListItem {
  id: string;
  image_filename: string;
  image_path: string;
  status: 'pending' | 'completed' | 'reviewed' | 'flagged';
  overall_severity: 'low' | 'medium' | 'high' | 'critical' | null;
  overall_action: 'accept' | 'rework' | 'reject' | 'manual_review' | null;
  total_defects: number;
  inference_time_ms: number | null;
  operator_name: string | null;
  batch_id: string | null;
  line_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
}

export interface AnalyticsSummary {
  total_inspections: number;
  total_defects: number;
  defect_rate: number;
  avg_inference_time_ms: number;
  review_correction_rate: number;
}

export interface DefectTrend {
  date: string;
  defect_type: string;
  count: number;
}

export interface SeverityDistribution {
  severity: string;
  count: number;
}

export interface ReviewStats {
  total_reviews: number;
  correction_rate: number;
}

export interface ReviewCreate {
  reviewer_name: string;
  defect_record_id?: string;
  corrected_label?: string;
  corrected_severity?: string;
  corrected_action?: string;
  is_false_positive: boolean;
  reviewer_notes?: string;
}
