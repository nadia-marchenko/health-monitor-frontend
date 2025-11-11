export interface AnalysisType {
  id: number;
  name: string;
  common_names: string[];
  standard_unit: string;
  reference_range_min: number;
  reference_range_max: number;
  description: string;
  created_at: string;
}

export interface AnalysisResult {
  id: number;
  analysis_name: string;
  value: number;
  unit: string;
  reference_range: string;
  test_date: string;
  verification_status: 'verified' | 'needs_review' | 'pending';
  ai_confidence_score?: number;
  ai_suggested_name?: string;
  ai_suggested_unit?: string;
  is_verified: boolean;
  needs_attention: boolean;
  is_favorite?: boolean;
  analysis_type_details: {
    id: number;
    name: string;
    standard_unit: string;
    reference_range_min?: number;
    reference_range_max?: number;
  };
  document_details?: {
    id: number;
    original_filename: string;
    uploaded_at: string;
  };
  created_at: string;
}

// New interface for parsed results from upload step
export interface ParsedAnalysisResult {
  analysis_name: string;
  value: number;
  unit: string;
  reference_range: string;
  raw_text: string;
  ai_verification: {
    verified: boolean;
    confidence: number;
    suggested_name: string;
    suggested_unit: string;
    notes: string;
  };
  editable: boolean;
}

// Updated upload response for two-step process
export interface UploadResponse {
  message: string;
  document_id: number;
  document: HealthDocument;
  parsed_results: ParsedAnalysisResult[];
  total_results: number;
  next_step: string;
}

// New interface for saving verified analysis
export interface SaveAnalysisRequest {
  document_id: number;
  analysis_results: {
    analysis_name: string;
    value: number;
    unit: string;
    reference_range: string;
    ai_confidence_score: number;
    ai_suggested_name: string;
    ai_suggested_unit: string;
    ai_notes: string;
    raw_text: string;
  }[];
}

export interface SaveAnalysisResponse {
  message: string;
  saved_results: AnalysisResult[];
  total_saved: number;
}

// Simple upload response: returns only the uploaded document
export interface SimpleUploadResponse {
  message?: string;
  document: HealthDocument;
}

export interface HealthDocument {
  id: number;
  file_url: string;
  original_filename: string;
  document_type: string;
  file_size: number;
  processing_status: 'processing' | 'completed' | 'failed';
  ai_verification_status: 'processing' | 'completed' | 'failed';
  uploaded_at: string;
  processed_at?: string;
}

export interface AnalysisHistory {
  analysis_type: AnalysisType;
  history: {
    id: number;
    value: number;
    unit: string;
    test_date: string;
    is_within_range: boolean;
    notes: string;
    analysis_result_details?: {
      id: number;
      verification_status: string;
      ai_confidence_score: number;
    };
    created_at: string;
  }[];
  total: number;
}

export interface AnalysisResultsResponse {
  analysis_results: AnalysisResult[];
  total: number;
  filters: {
    analysis_type: number | null;
    status: string | null;
    limit: number;
    favorites_only?: boolean;
  };
}

export interface AnalysisTypesResponse {
  analysis_types: AnalysisType[];
  total: number;
}

export interface DocumentsResponse {
  documents: HealthDocument[];
  total: number;
}

export interface HealthAnalysisFilters {
  analysis_type?: number;
  status?: 'verified' | 'needs_review' | 'pending';
  limit?: number;
  favorites_only?: boolean;
  sort_by?: 'test_date' | 'created_at';
  sort_order?: 'asc' | 'desc';
}

export interface ParsedAnalysisData {
  analysis_name: string;
  value: number | '';
  unit: string;
  test_date: string;
  ai_confidence_score?: number;
  ai_suggested_name?: string;
  ai_suggested_unit?: string;
  verification_status: 'pending' | 'needs_review' | 'verified';
  analysis_type_id?: number;
}

// Manual Analysis Entry Types
export interface ManualAnalysisRequest {
  analysis_name: string;
  value: number;
  unit: string;
  reference_range?: string;
  test_date?: string;
  analysis_type_id?: number;
  notes?: string;
}

export interface ManualAnalysisResponse {
  message: string;
  analysis_result: AnalysisResult;
  analysis_type_matched: boolean;
  analysis_type?: AnalysisType;
}

export interface AnalysisTypeSuggestion {
  id: number;
  name: string;
  common_names: string[];
  standard_unit: string;
  reference_range_min: number;
  reference_range_max: number;
  description: string;
  match_score: number;
}

export interface AnalysisTypeSuggestionsResponse {
  suggestions: AnalysisTypeSuggestion[];
  query: string;
  total: number;
}
