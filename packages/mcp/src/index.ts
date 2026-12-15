#!/usr/bin/env node
/**
 * DBSpace MCP server (stdio) — Supabase-style agent tools over Platform API.
 *
 * Env:
 *   DBSPACE_ACCESS_TOKEN  — org API token (dbs_live_…)
 *   DBSPACE_API_URL       — default https://dbspace.prpwebs.com
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { DbspaceClient } from "./client.js";

const apiUrl = (
  process.env.DBSPACE_API_URL || "https://dbspace.prpwebs.com"
).replace(/\/$/, "");
const accessToken = process.env.DBSPACE_ACCESS_TOKEN?.trim() || "";

if (!accessToken) {
  console.error(
    "DBSPACE_ACCESS_TOKEN is required. Create one in Org → Settings → API tokens.",
  );
  process.exit(1);
}

const client = new DbspaceClient({ apiUrl, accessToken });

const server = new McpServer({
  name: "dbspace",
  version: "0.1.0",
});

function textResult(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: typeof data === "string" ? data : JSON.stringify(data, null, 2),
      },
    ],
  };
}

server.tool(
  "list_projects",
  "List DBSpace projects for the authenticated organization.",
  {},
  async () => textResult(await client.listProjects()),
);

server.tool(
  "get_project",
  "Get a DBSpace project by id.",
  { project_id: z.string() },
  async ({ project_id }) => textResult(await client.getProject(project_id)),
);

server.tool(
  "create_project",
  "Create and provision a new managed PostgreSQL project.",
  {
    name: z.string().min(2).max(80),
    slug: z.string().max(48).optional(),
  },
  async ({ name, slug }) =>
    textResult(await client.createProject({ name, slug })),
);

server.tool(
  "get_connection_info",
  "Get DATABASE_URL and connection fields for a project (server-side secrets).",
  { project_id: z.string() },
  async ({ project_id }) =>
    textResult(await client.getConnectionInfo(project_id)),
);

server.tool(
  "get_project_status",
  "Health / status for a project database.",
  { project_id: z.string() },
  async ({ project_id }) => textResult(await client.getStatus(project_id)),
);

server.tool(
  "list_tables",
  "List base tables in the project database.",
  { project_id: z.string() },
  async ({ project_id }) => textResult(await client.listTables(project_id)),
);

server.tool(
  "get_database_schema",
  "Get columns for all user tables (information_schema).",
  { project_id: z.string() },
  async ({ project_id }) => textResult(await client.getSchema(project_id)),
);

server.tool(
  "execute_sql",
  "Run SQL against the project DB. Defaults to read_only=true (SELECT/WITH/…). Set read_only=false for DML (requires sql:write).",
  {
    project_id: z.string(),
    query: z.string().min(1),
    read_only: z.boolean().optional().default(true),
  },
  async ({ project_id, query, read_only }) =>
    textResult(await client.executeSql(project_id, query, read_only)),
);

server.tool(
  "run_migration",
  "Apply DDL / migration SQL (CREATE/ALTER/…). Prefer this for schema changes.",
  {
    project_id: z.string(),
    query: z.string().min(1),
    name: z.string().optional(),
  },
  async ({ project_id, query, name }) =>
    textResult(await client.runMigration(project_id, query, name)),
);

const transport = new StdioServerTransport();
await server.connect(transport);
