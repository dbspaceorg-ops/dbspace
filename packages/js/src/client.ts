import postgres from 'postgres';
import {
  DBSpaceConfigError,
  DBSpaceConnectionError,
  DBSpaceQueryError,
} from './errors';
import type { QueryResult, QueryOptions, PoolStats } from './types';

/**
 * Configuration options for DBSpace client
 */
export interface DBSpaceConfig {
  /**
   * PostgreSQL connection string
   * Format: postgresql://user:password@host:port/database
   */
  connectionString: string;

  /**
   * Maximum number of connections in the pool
   * @default 10
   */
  maxConnections?: number;

  /**
   * Idle timeout in seconds
   * @default 30
   */
  idleTimeout?: number;

  /**
   * Connection timeout in seconds
   * @default 10
   */
  connectionTimeout?: number;

  /**
   * Enable SSL connection
   * @default true
   */
  ssl?: boolean;

  /**
   * Custom postgres options (advanced)
   */
  options?: postgres.Options<{}>;
}

/**
 * DBSpace PostgreSQL client
 */
export interface DBSpaceClient {
  /**
   * Execute a SQL query
   */
  query<T = any>(sql: string, options?: QueryOptions): Promise<QueryResult<T>>;

  /**
   * Execute a SQL query with template literals
   */
  sql: postgres.Sql;

  /**
   * Get connection pool statistics
   */
  stats(): PoolStats;

  /**
   * Close all connections in the pool
   */
  close(): Promise<void>;

  /**
   * Check if the client is connected
   */
  isConnected(): Promise<boolean>;
}

/**
 * Create a new DBSpace client instance
 *
 * @example
 * ```typescript
 * import { createClient } from '@dbspacelibrary/js';
 *
 * const client = createClient({
 *   connectionString: process.env.DATABASE_URL!
 * });
 *
 * const result = await client.query('SELECT * FROM users LIMIT 10');
 * console.log(result.rows);
 * ```
 */
export function createClient(config: DBSpaceConfig): DBSpaceClient {
  // Validate configuration
  if (!config.connectionString) {
    throw new DBSpaceConfigError(
      'connectionString is required in DBSpace client configuration'
    );
  }

  if (!config.connectionString.startsWith('postgresql://') && 
      !config.connectionString.startsWith('postgres://')) {
    throw new DBSpaceConfigError(
      'connectionString must start with postgresql:// or postgres://'
    );
  }

  // Create postgres client with merged options
  let sql: postgres.Sql;

  try {
    sql = postgres(config.connectionString, {
      max: config.maxConnections ?? 10,
      idle_timeout: config.idleTimeout ?? 30,
      connect_timeout: config.connectionTimeout ?? 10,
      ssl: config.ssl !== false ? 'require' : false,
      ...config.options,
    });
  } catch (error) {
    throw new DBSpaceConnectionError(
      'Failed to create database connection',
      error
    );
  }

  // Create client interface
  const client: DBSpaceClient = {
    async query<T = any>(
      queryString: string,
      options?: QueryOptions
    ): Promise<QueryResult<T>> {
      try {
        const params = options?.params ?? [];
        const result = await sql.unsafe(queryString, params);

        return {
          rows: result as unknown as T[],
          count: result.count ?? result.length,
          command: result.command ?? 'UNKNOWN',
        };
      } catch (error) {
        throw new DBSpaceQueryError(
          `Query execution failed: ${error instanceof Error ? error.message : String(error)}`,
          error
        );
      }
    },

    sql,

    stats(): PoolStats {
      // postgres.js doesn't expose pool stats directly
      // Return a basic implementation
      return {
        total: config.maxConnections ?? 10,
        idle: 0,
        waiting: 0,
      };
    },

    async close(): Promise<void> {
      try {
        await sql.end({ timeout: 5 });
      } catch (error) {
        throw new DBSpaceConnectionError(
          'Failed to close database connections',
          error
        );
      }
    },

    async isConnected(): Promise<boolean> {
      try {
        await sql`SELECT 1`;
        return true;
      } catch {
        return false;
      }
    },
  };

  return client;
}
