#!/usr/bin/env node
import { buildAuthUrl } from "./linkedin.js";

const includeReadPosts = process.argv.includes("--read-posts");
const signInOnly = process.argv.includes("--signin-only");
const scopesIndex = process.argv.indexOf("--scopes");
const scopes = scopesIndex >= 0 ? process.argv[scopesIndex + 1] : undefined;

try {
  console.log(buildAuthUrl({
    includeReadPosts,
    scopes: signInOnly ? "openid profile email" : scopes,
  }));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
