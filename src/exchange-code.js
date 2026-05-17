#!/usr/bin/env node
import { exchangeCode } from "./linkedin.js";

const code = process.argv[2];

try {
  const result = await exchangeCode({ code });
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
