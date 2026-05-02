// src/utils/error.ts
// Centralised application error helpers and backwards-compatible response exports.

import { errorResponse } from "./response";

export class AppError extends Error {
	statusCode: number;
	details?: unknown;

	constructor(message: string, statusCode = 500, details?: unknown) {
		super(message);
		this.name = "AppError";
		this.statusCode = statusCode;
		this.details = details;
	}
}

export function isAppError(error: unknown): error is AppError {
	return error instanceof AppError;
}

export function handleApiError(
	error: unknown,
	fallbackMessage = "Terjadi kesalahan",
	fallbackStatus = 500
): Response {
	if (isAppError(error)) {
		return errorResponse(error.message, error.statusCode);
	}

	if (error instanceof Error) {
		return errorResponse(error.message || fallbackMessage, fallbackStatus);
	}

	return errorResponse(fallbackMessage, fallbackStatus);
}

export { errorResponse, successResponse } from "./response";
