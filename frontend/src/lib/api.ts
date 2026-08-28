import {
  Inspection,
  InspectionListItem,
  PaginatedResponse,
  AnalyticsSummary,
  DefectTrend,
  SeverityDistribution,
  ReviewCreate,
  ReviewStats
} from "../types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
    },
  });

  if (!response.ok) {
    let message = 'API request failed';
    try {
      const errorData = await response.json();
      message = errorData.detail || message;
    } catch (e) {
      // Ignore JSON parse error if response is not JSON
    }
    throw new ApiError(response.status, message);
  }

  return response.json();
}

export const api = {
  uploadInspection: async (file: File, metadata?: { operator_name?: string, batch_id?: string, line_id?: string, notes?: string }): Promise<Inspection> => {
    const formData = new FormData();
    formData.append('file', file);
    if (metadata) {
      if (metadata.operator_name) formData.append('operator_name', metadata.operator_name);
      if (metadata.batch_id) formData.append('batch_id', metadata.batch_id);
      if (metadata.line_id) formData.append('line_id', metadata.line_id);
      if (metadata.notes) formData.append('notes', metadata.notes);
    }
    
    // fetchApi doesn't work well with FormData when setting default headers, so use raw fetch
    const response = await fetch(`${API_BASE_URL}/inspections/`, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error('Upload failed');
    }
    return response.json();
  },

  getInspection: (id: string): Promise<Inspection> => 
    fetchApi<Inspection>(`/inspections/${id}`),

  getInspections: (page: number = 1, filters: any = {}): Promise<PaginatedResponse<InspectionListItem>> => {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    if (filters.status) params.append('status', filters.status);
    if (filters.severity) params.append('severity', filters.severity);
    if (filters.batch_id) params.append('batch_id', filters.batch_id);
    
    return fetchApi<PaginatedResponse<InspectionListItem>>(`/inspections/?${params.toString()}`);
  },

  deleteInspection: (id: string): Promise<void> => 
    fetchApi<void>(`/inspections/${id}`, { method: 'DELETE' }),

  flagInspection: (id: string): Promise<void> =>
    fetchApi<void>(`/inspections/${id}/flag`, { method: 'POST' }),

  getReviewQueue: (page: number = 1): Promise<PaginatedResponse<InspectionListItem>> => 
    fetchApi<PaginatedResponse<InspectionListItem>>(`/reviews/queue?page=${page}`),

  submitReview: (inspectionId: string, review: ReviewCreate): Promise<void> => 
    fetchApi<void>(`/reviews/${inspectionId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(review),
    }),

  getReviewStats: (): Promise<ReviewStats> => 
    fetchApi<ReviewStats>(`/reviews/stats`),

  getAnalyticsSummary: (): Promise<AnalyticsSummary> => 
    fetchApi<AnalyticsSummary>(`/analytics/summary`),

  getDefectTrends: (days: number = 30): Promise<DefectTrend[]> => 
    fetchApi<DefectTrend[]>(`/analytics/trends?days=${days}`),

  getSeverityDistribution: (): Promise<SeverityDistribution[]> => 
    fetchApi<SeverityDistribution[]>(`/analytics/severity`),
};

export const getImageUrl = (path: string | undefined): string => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${API_BASE_URL}/${path.replace(/^\//, '')}`;
};
