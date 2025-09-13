# Backend Requirements for Enhanced All Results View

## Overview
The frontend has been updated to show analysis cards with enhanced features including trend data, expandable sections, and manual data entry. The following backend improvements are needed to support these new features.

## Required API Endpoints

### 1. Trend Data for Analysis Cards
**Endpoint:** `GET /api/analysis-results/{analysis_type_id}/trend`

**Purpose:** Provide 6-month trend data for each analysis type to show percentage changes and direction.

**Response Format:**
```json
{
  "analysis_type_id": 1,
  "current_value": 120.5,
  "current_unit": "mg/dL",
  "current_date": "2024-01-15",
  "previous_value": 115.2,
  "previous_date": "2023-07-15",
  "percentage_change": 4.6,
  "direction": "up",
  "trend_period": "6_months"
}
```

### 2. Manual Data Entry
**Endpoint:** `POST /api/analysis-results/manual`

**Purpose:** Allow users to manually add new data points for analysis types.

**Request Format:**
```json
{
  "analysis_type_id": 1,
  "value": 125.0,
  "unit": "mg/dL",
  "test_date": "2024-01-20",
  "notes": "Optional notes about the measurement"
}
```

**Response Format:**
```json
{
  "message": "Data point added successfully",
  "analysis_result": {
    "id": 123,
    "analysis_name": "Total Cholesterol",
    "value": 125.0,
    "unit": "mg/dL",
    "test_date": "2024-01-20",
    "verification_status": "verified",
    "is_verified": true,
    "needs_attention": false,
    "analysis_type_details": {
      "id": 1,
      "name": "Total Cholesterol",
      "standard_unit": "mg/dL",
      "reference_range_min": 100,
      "reference_range_max": 200
    },
    "created_at": "2024-01-20T10:30:00Z"
  }
}
```

### 3. Latest Results Only
**Endpoint:** `GET /api/analysis-results/latest`

**Purpose:** Get only the most recent result for each analysis type (instead of all results).

**Query Parameters:**
- `limit`: Number of results to return (optional, default: 50)
- `analysis_type`: Filter by specific analysis type (optional)

**Response Format:**
```json
{
  "analysis_results": [
    {
      "id": 123,
      "analysis_name": "Total Cholesterol",
      "value": 125.0,
      "unit": "mg/dL",
      "reference_range": "100-200 mg/dL",
      "test_date": "2024-01-15",
      "verification_status": "verified",
      "ai_confidence_score": 0.95,
      "is_verified": true,
      "needs_attention": false,
      "analysis_type_details": {
        "id": 1,
        "name": "Total Cholesterol",
        "standard_unit": "mg/dL",
        "reference_range_min": 100,
        "reference_range_max": 200
      },
      "created_at": "2024-01-15T10:30:00Z"
    }
  ],
  "total": 1
}
```

## Database Schema Updates

### 1. Analysis Results Table
Add the following fields if not already present:
- `notes`: TEXT field for manual entry notes
- `entry_type`: ENUM('document', 'manual') to distinguish between document-parsed and manually entered data
- `entry_source`: VARCHAR to track who/how the data was entered

### 2. Trend Calculation
Implement a function or stored procedure to calculate 6-month trends:
- Compare current value with value from 6 months ago
- Calculate percentage change
- Determine direction (up/down/stable)
- Handle cases where no historical data exists

## Implementation Notes

### 1. Trend Data Calculation
- Calculate trends based on the most recent test date for each analysis type
- Compare with the closest test date approximately 6 months prior
- If no 6-month historical data exists, return null or indicate insufficient data
- Consider using a sliding window approach (e.g., 5-7 months) if exact 6-month data isn't available

### 2. Manual Data Entry Validation
- Validate that the analysis_type_id exists
- Ensure value is numeric and within reasonable bounds
- Validate test_date is not in the future
- Check unit consistency with analysis type standard unit

### 3. Performance Considerations
- Index the test_date field for efficient trend calculations
- Consider caching trend data for frequently accessed analysis types
- Implement pagination for large result sets

### 4. Security Considerations
- Ensure users can only add manual data for their own account
- Validate all input data to prevent injection attacks
- Implement rate limiting for manual data entry endpoints

## Testing Requirements

### 1. Unit Tests
- Test trend calculation logic with various scenarios
- Test manual data entry validation
- Test latest results filtering

### 2. Integration Tests
- Test complete flow from manual entry to trend calculation
- Test API endpoints with various input scenarios
- Test error handling for invalid data

### 3. Performance Tests
- Test trend calculation performance with large datasets
- Test API response times for latest results endpoint
- Test concurrent manual data entry

## Migration Strategy

1. **Phase 1:** Implement trend calculation endpoint
2. **Phase 2:** Add manual data entry endpoint
3. **Phase 3:** Update existing endpoints to support latest results filtering
4. **Phase 4:** Add database indexes and optimizations
5. **Phase 5:** Implement caching and performance improvements

## Error Handling

The backend should handle the following error scenarios:
- Invalid analysis_type_id
- Missing or invalid value/date data
- No historical data for trend calculation
- Database connection issues
- Permission/authorization errors

All error responses should follow a consistent format:
```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": "Additional error details if applicable"
}
```
