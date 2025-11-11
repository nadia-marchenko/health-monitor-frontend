import { api } from './api';
import { API_BASE_URL } from '../config/api';
import {
  UploadResponse,
  SimpleUploadResponse,
  SaveAnalysisRequest,
  SaveAnalysisResponse,
  AnalysisTypesResponse,
  AnalysisResultsResponse,
  DocumentsResponse,
  AnalysisHistory,
  HealthAnalysisFilters,
  HealthDocument,
  ManualAnalysisRequest,
  ManualAnalysisResponse,
  AnalysisTypeSuggestionsResponse,
} from '../types/health';

const HEALTH_ANALYSIS_BASE_URL = '/api/health-analysis';

export const healthService = {
  // Step 1: Upload and parse document (don't save to DB yet)
  uploadDocument: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post(`${HEALTH_ANALYSIS_BASE_URL}/upload/`, formData);
    return response.data;
  },

  // Simple upload that returns the document with direct file_url
  uploadSimpleDocument: async (file: File): Promise<SimpleUploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post(`${HEALTH_ANALYSIS_BASE_URL}/upload-simple/`, formData);
    return response.data;
  },

  // Step 2: Save verified analysis results to database
  saveAnalysis: async (data: SaveAnalysisRequest): Promise<SaveAnalysisResponse> => {
    const response = await api.post(`${HEALTH_ANALYSIS_BASE_URL}/save-analysis/`, data);
    return response.data;
  },

  // Get document for iframe viewing
  getDocumentUrl: (documentId: number): string => {
    // Use the correct endpoint pattern as specified in the integration guide
    const url = `${API_BASE_URL}/api/health-analysis/document/${documentId}/`;
    console.log('Generated document URL:', url);
    return url;
  },

  // Get document status update
  getDocumentStatus: async (documentId: number): Promise<HealthDocument> => {
    const response = await api.get(`${HEALTH_ANALYSIS_BASE_URL}/documents/${documentId}/status/`);
    return response.data;
  },

  // Get all available analysis types
  getAnalysisTypes: async (): Promise<AnalysisTypesResponse> => {
    const response = await api.get(`${HEALTH_ANALYSIS_BASE_URL}/types/`);
    return response.data;
  },

  // Get user's analysis results with optional filtering
  getAnalysisResults: async (filters: HealthAnalysisFilters = {}): Promise<AnalysisResultsResponse> => {
    const params = new URLSearchParams();
    
    if (filters.analysis_type) {
      params.append('analysis_type', filters.analysis_type.toString());
    }
    if (filters.status) {
      params.append('status', filters.status);
    }
    if (filters.limit) {
      params.append('limit', filters.limit.toString());
    }
    if (typeof filters.favorites_only !== 'undefined') {
      params.append('favorites_only', String(filters.favorites_only ? 1 : 0));
    }

    const url = `${HEALTH_ANALYSIS_BASE_URL}/results/${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await api.get(url);
    return response.data;
  },

  // Get user's uploaded documents
  getDocuments: async (): Promise<DocumentsResponse> => {
    const response = await api.get(`${HEALTH_ANALYSIS_BASE_URL}/documents/`);
    return response.data;
  },

  // Get analysis history for a specific type
  getAnalysisHistory: async (analysisTypeId: number): Promise<AnalysisHistory> => {
    const response = await api.get(`${HEALTH_ANALYSIS_BASE_URL}/history/${analysisTypeId}/`);
    return response.data;
  },

  // Health check for the service
  healthCheck: async (): Promise<{ 
    status: string; 
    service: string; 
    message: string; 
    features: Record<string, any> 
  }> => {
    const response = await api.get(`${HEALTH_ANALYSIS_BASE_URL}/health/`);
    return response.data;
  },

  // Manual Analysis Entry Methods
  addManualAnalysis: async (data: ManualAnalysisRequest): Promise<ManualAnalysisResponse> => {
    const response = await api.post(`${HEALTH_ANALYSIS_BASE_URL}/add-manual/`, data);
    return response.data;
  },

  getAnalysisTypeSuggestions: async (query: string): Promise<AnalysisTypeSuggestionsResponse> => {
    const response = await api.get(`${HEALTH_ANALYSIS_BASE_URL}/suggest-types/?q=${encodeURIComponent(query)}`);
    return response.data;
  },

  // CRUD for individual analysis result
  getAnalysisResult: async (resultId: number) => {
    const response = await api.get(`${HEALTH_ANALYSIS_BASE_URL}/results/${resultId}/`);
    return response.data;
  },

  updateAnalysisResult: async (
    resultId: number,
    data: Partial<{
      analysis_name: string;
      analysis_type_id: number;
      value: number;
      unit: string;
      reference_range: string;
      test_date: string;
      notes: string;
    }>
  ): Promise<{ message: string }> => {
    const response = await api.patch(`${HEALTH_ANALYSIS_BASE_URL}/results/${resultId}/`, data);
    return response.data;
  },

  deleteAnalysisResult: async (resultId: number): Promise<{ message: string }> => {
    const response = await api.delete(`${HEALTH_ANALYSIS_BASE_URL}/results/${resultId}/`);
    return response.data;
  },

  // Get latest results only (one per analysis type)
  getLatestAnalysisResults: async (filters: HealthAnalysisFilters = {}): Promise<AnalysisResultsResponse> => {
    const params = new URLSearchParams();
    
    if (filters.analysis_type) {
      params.append('analysis_type', filters.analysis_type.toString());
    }
    if (filters.status) {
      params.append('status', filters.status);
    }
    if (filters.limit) {
      params.append('limit', filters.limit.toString());
    }
    if (typeof filters.favorites_only !== 'undefined') {
      params.append('favorites_only', String(filters.favorites_only ? 1 : 0));
    }
    if (filters.sort_by) {
      params.append('sort_by', filters.sort_by);
    }
    if (filters.sort_order) {
      params.append('sort_order', filters.sort_order);
    }

    const url = `${HEALTH_ANALYSIS_BASE_URL}/results/latest/${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await api.get(url);
    return response.data;
  },

  // Favorites management
  addFavorite: async (analysisTypeId: number): Promise<{ message: string }> => {
    const response = await api.post(`${HEALTH_ANALYSIS_BASE_URL}/favorites/add/`, {
      analysis_type_id: analysisTypeId,
    });
    return response.data;
  },

  removeFavorite: async (analysisTypeId: number): Promise<{ message: string }> => {
    const response = await api.delete(`${HEALTH_ANALYSIS_BASE_URL}/favorites/${analysisTypeId}/remove/`);
    return response.data;
  },

  // Get trend data for analysis type
  getAnalysisTrend: async (analysisTypeId: number): Promise<{
    analysis_type_id: number;
    current_value: number;
    current_unit: string;
    current_date: string;
    previous_value: number;
    previous_date: string;
    percentage_change: number;
    direction: 'up' | 'down' | 'stable' | 'insufficient_data';
    trend_period: string;
  }> => {
    const response = await api.get(`${HEALTH_ANALYSIS_BASE_URL}/analysis-results/${analysisTypeId}/trend/`);
    return response.data;
  },

  // Add manual data point
  addManualDataPoint: async (data: {
    analysis_type_id: number;
    value: number;
    unit: string;
    test_date: string;
    notes?: string;
    // Preserve the original analysis name when adding data from Detail Modal
    analysis_name?: string;
  }): Promise<{
    message: string;
    analysis_result: any;
  }> => {
    const response = await api.post(`${HEALTH_ANALYSIS_BASE_URL}/add-manual/`, data);
    return response.data;
  },
};
