/**
 * Result of a query execution
 */
export interface QueryResult<T = any> {
  rows: T[];
  count: number;
  command: string;
}

/**
 * Options for query execution
 */
export interface QueryOptions {
  /**
   * Query parameters to prevent SQL injection
   */
  params?: any[];
  
  /**
   * Query timeout in milliseconds
   */
  timeout?: number;
}

/**
 * Connection pool statistics
 */
export interface PoolStats {
  total: number;
  idle: number;
  waiting: number;
}
