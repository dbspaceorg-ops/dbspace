# `@dbspacelibrary/mcp`

**DBSpace MCP server** — connect Cursor, Claude Code, Windsurf, and other MCP clients to your managed Postgres projects (Supabase-style agent flow).

> **The Database for AI Builders.**  
> One database. Every AI builder.

## What it does

| Tool | Purpose |
|------|---------|
| `list_projects` | List org projects |
| `get_project` | Project details |
| `create_project` | Provision a new Postgres DB |
| `get_connection_info` | `DATABASE_URL` + host/user/db |
| `get_project_status` | Health |
| `list_tables` | Tables |
| `get_database_schema` | Columns |
| `execute_sql` | SQL (`read_only` default **true**) |
| `run_migration` | DDL migrations |

Calls the DBSpace **Platform API** (`/api/v1/...`) with an org **API token**.

## 1) Create an API token

1. Sign in at [dbspace.prpwebs.com](https://dbspace.prpwebs.com)  
2. Org → **Settings** → **API tokens**  
3. Create token (copy once) — prefix `dbs_live_…`

## 2) Cursor config

`~/.cursor/mcp.json` (or project `.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "dbspace": {
      "command": "npx",
      "args": ["-y", "@dbspacelibrary/mcp"],
      "env": {
        "DBSPACE_ACCESS_TOKEN": "dbs_live_YOUR_TOKEN",
        "DBSPACE_API_URL": "https://dbspace.prpwebs.com"
      }
    }
  }
}
```

Local monorepo (dev):

```json
{
  "mcpServers": {
    "dbspace": {
      "command": "node",
      "args": ["/absolute/path/to/yourdb/packages/mcp/dist/index.js"],
      "env": {
        "DBSPACE_ACCESS_TOKEN": "dbs_live_YOUR_TOKEN",
        "DBSPACE_API_URL": "http://localhost:3000"
      }
    }
  }
}
```

## 3) Example agent prompt

> Create a Next.js CRM on DBSpace. Create customers, leads, and activities tables. Wire `DATABASE_URL` with `@dbspacelibrary/js`.

Agent should: `list_projects` / `create_project` → `run_migration` → `get_connection_info` → app env.

## Security

- Tokens are org-scoped; revoke anytime in Settings  
- `execute_sql` defaults to **read-only**  
- Prefer `run_migration` for DDL  
- Never paste production tokens into chat prompts long-term — use MCP env  

## Develop

```bash
cd packages/mcp
pnpm install
pnpm build
DBSPACE_ACCESS_TOKEN=… DBSPACE_API_URL=http://localhost:3000 pnpm start
```

## Related

- Platform site: https://dbspace.prpwebs.com/ai  
- Docs: https://dbspace.prpwebs.com/docs#mcp  
- Plan: `docs/AI_BUILDERS_PLAN.md`  
