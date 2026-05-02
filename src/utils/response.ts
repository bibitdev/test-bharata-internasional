// src/utils/response.ts
// Centralised API response helpers for App Router route handlers.

export interface ApiResponse<T = unknown> {
	success: boolean;
	data?: T;
	message?: string;
}

function apiResponse<T>(payload: ApiResponse<T>, status: number): Response {
	return Response.json(payload, { status });
}

export function successResponse<T>(data?: T, status: number = 200, message?: string): Response {
	return apiResponse(
		{
			success: true,
			...(data !== undefined ? { data } : {}),
			...(message ? { message } : {}),
		},
		status
	);
}

export function errorResponse(message: string, status: number = 500): Response {
	return apiResponse(
		{
			success: false,
			message,
		},
		status
	);
}
