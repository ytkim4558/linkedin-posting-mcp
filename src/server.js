#!/usr/bin/env node
import { createInterface } from "node:readline";
import {
  buildAuthUrl,
  draftPost,
  exchangeCode,
  getMyProfile,
  getMyPosts,
  publishTextPost,
} from "./linkedin.js";
import { deleteToken } from "./token-store.js";

const tools = [
  {
    name: "linkedin_auth_url",
    description: "Create a LinkedIn OAuth URL for official API scopes. Open it in a browser and copy the callback code.",
    inputSchema: {
      type: "object",
      properties: {
        state: { type: "string" },
        scopes: { type: "string", description: "Default: openid profile email w_member_social" },
        includeReadPosts: { type: "boolean", description: "Add r_member_social to test reading authenticated member posts" },
      },
    },
  },
  {
    name: "linkedin_exchange_code",
    description: "Exchange a LinkedIn OAuth callback code for a local access token.",
    inputSchema: {
      type: "object",
      required: ["code"],
      properties: {
        code: { type: "string" },
      },
    },
  },
  {
    name: "linkedin_get_my_profile",
    description: "Get the authenticated user's basic LinkedIn OIDC profile.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "linkedin_get_my_posts",
    description: "Retrieve recent posts for the authenticated member using the official Posts API. Requires r_member_social.",
    inputSchema: {
      type: "object",
      properties: {
        count: { type: "number", default: 10 },
        start: { type: "number", default: 0 },
        viewContext: { type: "string", enum: ["AUTHOR", "READER"], default: "AUTHOR" },
      },
    },
  },
  {
    name: "linkedin_draft_post",
    description: "Draft a LinkedIn post without publishing. Use this before requesting user approval.",
    inputSchema: {
      type: "object",
      required: ["topic"],
      properties: {
        topic: { type: "string" },
        audience: { type: "string" },
        tone: { type: "string", default: "professional" },
        language: { type: "string", enum: ["ko", "en", "both"], default: "both" },
      },
    },
  },
  {
    name: "linkedin_publish_text_post",
    description: "Publish a text post to LinkedIn. Call only after explicit user approval of the exact text.",
    inputSchema: {
      type: "object",
      required: ["text"],
      properties: {
        text: { type: "string" },
        visibility: { type: "string", enum: ["PUBLIC", "CONNECTIONS"], default: "PUBLIC" },
      },
    },
  },
  {
    name: "linkedin_logout",
    description: "Delete the local LinkedIn access token file.",
    inputSchema: { type: "object", properties: {} },
  },
];

const handlers = {
  linkedin_auth_url: buildAuthUrl,
  linkedin_exchange_code: exchangeCode,
  linkedin_get_my_profile: getMyProfile,
  linkedin_get_my_posts: getMyPosts,
  linkedin_draft_post: draftPost,
  linkedin_publish_text_post: publishTextPost,
  linkedin_logout: deleteToken,
};

const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on("line", async (line) => {
  line = line.replace(/^\uFEFF/, "");
  if (!line.trim()) return;

  let request;
  try {
    request = JSON.parse(line);
  } catch (error) {
    sendError(null, -32700, `Parse error: ${error.message}`);
    return;
  }

  try {
    await handleRequest(request);
  } catch (error) {
    sendError(request.id ?? null, -32603, error.message);
  }
});

async function handleRequest(request) {
  if (request.method === "initialize") {
    sendResult(request.id, {
      protocolVersion: request.params?.protocolVersion || "2024-11-05",
      capabilities: { tools: {} },
      serverInfo: { name: "linkedin-posting-mcp", version: "0.1.0" },
    });
    return;
  }

  if (request.method === "notifications/initialized") return;

  if (request.method === "tools/list") {
    sendResult(request.id, { tools });
    return;
  }

  if (request.method === "tools/call") {
    const name = request.params?.name;
    const args = request.params?.arguments || {};
    const handler = handlers[name];
    if (!handler) {
      sendError(request.id, -32602, `Unknown tool: ${name}`);
      return;
    }

    const result = await handler(args);
    sendResult(request.id, {
      content: [
        {
          type: "text",
          text: typeof result === "string" ? result : JSON.stringify(result, null, 2),
        },
      ],
    });
    return;
  }

  sendError(request.id ?? null, -32601, `Method not found: ${request.method}`);
}

function sendResult(id, result) {
  process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id, result })}\n`);
}

function sendError(id, code, message) {
  process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id, error: { code, message } })}\n`);
}
