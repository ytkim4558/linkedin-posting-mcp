import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { getConfig } from "./config.js";

export async function readToken() {
  const { tokenFile } = getConfig();
  try {
    return JSON.parse(await readFile(tokenFile, "utf8"));
  } catch {
    return null;
  }
}

export async function writeToken(token) {
  const { tokenFile } = getConfig();
  await mkdir(dirname(tokenFile), { recursive: true });
  await writeFile(tokenFile, JSON.stringify({ ...token, savedAt: new Date().toISOString() }, null, 2), {
    encoding: "utf8",
    mode: 0o600,
  });
  return tokenFile;
}

export async function deleteToken() {
  const { tokenFile } = getConfig();
  await rm(tokenFile, { force: true });
  return tokenFile;
}
