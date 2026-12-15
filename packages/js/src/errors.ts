/**
 * Base error class for all DBSpace client errors
 */
export class DBSpaceError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly cause?: unknown
  ) {
    super(message);
    this.name = 'DBSpaceError';
    
    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, DBSpaceError);
    }
  }
}

/**
 * Error thrown when connection to the database fails
 */
export class DBSpaceConnectionError extends DBSpaceError {
  constructor(message: string, cause?: unknown) {
    super(message, 'CONNECTION_ERROR', cause);
    this.name = 'DBSpaceConnectionError';
  }
}

/**
 * Error thrown when a query execution fails
 */
export class DBSpaceQueryError extends DBSpaceError {
  constructor(message: string, cause?: unknown) {
    super(message, 'QUERY_ERROR', cause);
    this.name = 'DBSpaceQueryError';
  }
}

/**
 * Error thrown when configuration is invalid
 */
export class DBSpaceConfigError extends DBSpaceError {
  constructor(message: string) {
    super(message, 'CONFIG_ERROR');
    this.name = 'DBSpaceConfigError';
  }
}
