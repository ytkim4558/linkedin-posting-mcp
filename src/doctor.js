#!/usr/bin/env node
import { existsSync } from "node:fs";
import { getConfig, missingConfig } from "./config.js";

const config = getConfig();
const missing = missingConfig(config);

console.log("linkedin-official-mcp doctor");
console.log(`node: ${process.version}`);
console.log(`client id: ${config.clientId ? "set" : "missing"}`);
console.log(`client secret: ${config.clientSecret ? "set" : "missing"}`);
console.log(`redirect uri: ${config.redirectUri}`);
console.log(`token file: ${config.tokenFile}`);
console.log(`token exists: ${existsSync(config.tokenFile)}`);

if (missing.length) {
  console.log(`missing env: ${missing.join(", ")}`);
  process.exitCode = 1;
}
