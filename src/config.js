import { homedir } from "node:os";
import { join } from "node:path";

export function getConfig() {
  return {
    clientId: process.env.LINKEDIN_CLIENT_ID || "",
    clientSecret: process.env.LINKEDIN_CLIENT_SECRET || "",
    redirectUri: process.env.LINKEDIN_REDIRECT_URI || "http://localhost:3000/callback",
    tokenFile:
      process.env.LINKEDIN_MCP_TOKEN_FILE ||
      join(homedir(), ".linkedin-official-mcp", "token.json"),
  };
}

export function missingConfig(config = getConfig()) {
  const missing = [];
  if (!config.clientId) missing.push("LINKEDIN_CLIENT_ID");
  if (!config.clientSecret) missing.push("LINKEDIN_CLIENT_SECRET");
  if (!config.redirectUri) missing.push("LINKEDIN_REDIRECT_URI");
  return missing;
}
