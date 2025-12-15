import type {
  ApiResponse,
  PaginatedResponse,
  PaginationParams,
} from "../types/common.types.js";

// ============================================
// Base Response Builder
// ============================================

const createBaseResponse = (
  success: boolean
): Pick<ApiResponse, "success" | "timestamp"> => ({
  success,
  timestamp: new Date().toISOString(),
});

// ============================================
// Success Responses
// ============================================

export const successResponse = <T = any>(
  data: T,
  message = "Success"
): ApiResponse<T> => ({
  ...createBaseResponse(true),
  message,
  data,
});

// ============================================
// Paginated Responses
// ============================================

export const paginatedResponse = <T>(
  data: T[],
  pagination: PaginationParams
): PaginatedResponse<T> => ({
  ...createBaseResponse(true),
  data,
  pagination,
});
