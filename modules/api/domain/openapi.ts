/** OpenAPI 3.1 description of API v1, served at /api/v1/openapi.json. Keep in step with the handlers. */
export function openApiDocument(serverUrl: string) {
  const error = { $ref: "#/components/schemas/Error" };
  const errors = (...codes: number[]) =>
    Object.fromEntries(codes.map((c) => [String(c), { description: "Error", content: { "application/json": { schema: error } } }]));
  const json = (schema: object) => ({ "application/json": { schema } });
  const idParam = { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } };
  return {
    openapi: "3.1.0",
    info: {
      title: "Lifetime QR Code API",
      version: "1.0.0",
      description: "Permanent dynamic QR codes. The API cannot stop, delete or pause a code.",
    },
    servers: [{ url: `${serverUrl}/api/v1` }],
    security: [{ bearer: [] }],
    components: {
      securitySchemes: { bearer: { type: "http", scheme: "bearer", description: "ltqr_sk_… key from the dashboard" } },
      schemas: {
        Error: {
          type: "object",
          properties: {
            error: {
              type: "object",
              required: ["code", "message"],
              properties: { code: { type: "string" }, message: { type: "string" }, details: {} },
            },
          },
        },
        Code: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            object: { const: "code" },
            short_link: { type: "string", format: "uri" },
            name: { type: ["string", "null"] },
            type: { type: "string", description: "Read-only code type; page is a hosted page." },
            destination: { type: ["string", "null"], description: "Null for page codes. Only URL codes accept destination changes." },
            status: { enum: ["active", "archived", "paused", "refunded", "disputed"] },
            working: { type: "boolean" },
            client_id: { type: ["string", "null"], format: "uuid" },
            scan_counting: { type: "boolean" },
            created_at: { type: "string", format: "date-time" },
            updated_at: { type: "string", format: "date-time" },
          },
        },
        CodeList: {
          type: "object",
          properties: {
            object: { const: "list" },
            data: { type: "array", items: { $ref: "#/components/schemas/Code" } },
            has_more: { type: "boolean" },
            next_cursor: { type: ["string", "null"] },
          },
        },
      },
    },
    paths: {
      "/account": {
        get: {
          summary: "Credits and today's usage",
          responses: {
            "200": {
              description: "Account",
              content: json({
                type: "object",
                properties: {
                  object: { const: "account" },
                  code_credits: { type: "integer" },
                  requests_today: { type: "integer" },
                  requests_per_day: { type: "integer" },
                },
              }),
            },
            ...errors(401, 403, 429),
          },
        },
      },
      "/codes": {
        get: {
          summary: "List codes",
          parameters: [
            { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 200, default: 50 } },
            { name: "cursor", in: "query", schema: { type: "string" } },
            { name: "client_id", in: "query", schema: { type: "string" }, description: "A client id, or none" },
            { name: "include_archived", in: "query", schema: { type: "boolean", default: true } },
          ],
          responses: { "200": { description: "Codes", content: json({ $ref: "#/components/schemas/CodeList" }) }, ...errors(400, 401, 403, 429) },
        },
        post: {
          summary: "Create codes from credits (all or nothing)",
          requestBody: {
            required: true,
            content: json({
              oneOf: [
                { type: "object", required: ["destination"], properties: { destination: { type: "string" }, name: { type: "string" } } },
                {
                  type: "object",
                  required: ["codes"],
                  properties: {
                    codes: {
                      type: "array",
                      minItems: 1,
                      maxItems: 100,
                      items: { type: "object", required: ["destination"], properties: { destination: { type: "string" }, name: { type: "string" } } },
                    },
                  },
                },
              ],
            }),
          },
          responses: { "201": { description: "Created", content: json({ $ref: "#/components/schemas/CodeList" }) }, ...errors(400, 401, 402, 403, 422, 429) },
        },
      },
      "/codes/{id}": {
        get: {
          summary: "Get a code",
          parameters: [idParam],
          responses: { "200": { description: "Code", content: json({ $ref: "#/components/schemas/Code" }) }, ...errors(401, 403, 404, 429) },
        },
        patch: {
          summary: "Change destination, name or archived",
          parameters: [idParam],
          requestBody: {
            required: true,
            content: json({
              type: "object",
              additionalProperties: false,
              minProperties: 1,
              properties: { destination: { type: "string" }, name: { type: ["string", "null"] }, archived: { type: "boolean" } },
            }),
          },
          responses: { "200": { description: "Code", content: json({ $ref: "#/components/schemas/Code" }) }, ...errors(400, 401, 403, 404, 409, 422, 429) },
        },
      },
      "/codes/{id}/scans": {
        get: {
          summary: "Scan statistics (UTC days)",
          parameters: [idParam, { name: "days", in: "query", schema: { enum: [7, 30, 90], default: 30 } }],
          responses: { "200": { description: "Stats" }, ...errors(400, 401, 403, 404, 429) },
        },
      },
    },
    webhooks: {
      "scans.daily": {
        post: {
          summary: "Yesterday's scans per code, daily after 01:30 UTC. Header Ltqr-Signature: t=…,v1=…",
          responses: { "200": { description: "Any 2xx acknowledges" } },
        },
      },
    },
  };
}
