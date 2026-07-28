export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number = 400, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, AppError.prototype);
  }

  static notFound(entity: string, id?: string): AppError {
    const msg = id ? `${entity} with id '${id}' not found` : `${entity} not found`;
    return new AppError(msg, 404);
  }

  static badRequest(message: string): AppError {
    return new AppError(message, 400);
  }

  static unauthorized(message: string = 'Authentication required'): AppError {
    return new AppError(message, 401);
  }

  static forbidden(message: string = 'Insufficient permissions'): AppError {
    return new AppError(message, 403);
  }

  static conflict(message: string): AppError {
    return new AppError(message, 409);
  }
}

export class ValidationError extends AppError {
  public readonly details: any;

  constructor(details: any) {
    super('Validation failed', 400);
    this.details = details;
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}
