export { createClient, type DBSpaceClient, type DBSpaceConfig } from './client';
export {
  DBSpaceError,
  DBSpaceConnectionError,
  DBSpaceQueryError,
  DBSpaceConfigError,
} from './errors';
export type { QueryResult, QueryOptions, PoolStats } from './types';
