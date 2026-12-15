export type DbspaceClientOptions = {
  apiUrl: string;
  accessToken: string;
};

export class DbspaceApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "DbspaceApiError";
  }
}

export class DbspaceClient {
  constructor(private opts: DbspaceClientOptions) {}

  private async request<T>(
    path: string,
    init?: RequestInit,
  ): Promise<T> {
    const res = await fetch(`${this.opts.apiUrl}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${this.opts.accessToken}`,
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    });
    const text = await res.text();
    let body: unknown = null;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = { error: text };
    }
    if (!res.ok) {
      const msg =
        typeof body === "object" &&
        body &&
        "error" in body &&
        typeof (body as { error: unknown }).error === "string"
          ? (body as { error: string }).error
          : `HTTP ${res.status}`;
      throw new DbspaceApiError(res.status, msg);
    }
    return body as T;
  }

  listProjects() {
    return this.request<{ projects: unknown[] }>("/api/v1/projects");
  }

  createProject(input: { name: string; slug?: string }) {
    return this.request("/api/v1/projects", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  getProject(projectId: string) {
    return this.request(`/api/v1/projects/${projectId}`);
  }

  getConnectionInfo(projectId: string) {
    return this.request(`/api/v1/projects/${projectId}/connection`);
  }

  getStatus(projectId: string) {
    return this.request(`/api/v1/projects/${projectId}/status`);
  }

  listTables(projectId: string) {
    return this.request<{ tables: unknown[] }>(
      `/api/v1/projects/${projectId}/tables`,
    );
  }

  getSchema(projectId: string) {
    return this.request<{ tables: unknown[] }>(
      `/api/v1/projects/${projectId}/schema`,
    );
  }

  executeSql(
    projectId: string,
    query: string,
    readOnly = true,
  ) {
    return this.request(`/api/v1/projects/${projectId}/query`, {
      method: "POST",
      body: JSON.stringify({ query, read_only: readOnly }),
    });
  }

  runMigration(projectId: string, query: string, name?: string) {
    return this.request(`/api/v1/projects/${projectId}/migrate`, {
      method: "POST",
      body: JSON.stringify({ query, name }),
    });
  }
}
