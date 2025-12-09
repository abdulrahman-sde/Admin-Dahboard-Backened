export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational: boolean = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
// 400 - Bad Request / Validation Error
export class ValidationError extends AppError {
  constructor(message: string) {
    super(400, message);
  }
}
// 401 - Unauthorized (not logged in)
export class UnauthorizedError extends AppError {
  constructor(message: string = "Unauthorized") {
    super(401, message);
  }
}
// 404 - Not Found
export class NotFoundError extends AppError {
  constructor(message: string = "Not found") {
    super(404, message);
  }
}

// 409 - Conflict (e.g., email already exists)
export class ConflictError extends AppError {
  constructor(message: string = "Already exists") {
    super(409, message);
  }
}
// 429 - Too Many Requests (rate limiting)
export class TooManyRequestsError extends AppError {
  constructor(message: string = "Too many requests, please try again later") {
    super(429, message);
  }
}

// 500 - Internal Server Error (you don't throw this, it's caught automatically)
export class InternalServerError extends AppError {
  constructor(message: string = "Internal server error") {
    super(500, message, false); // isOperational = false (unexpected error)
  }
}
