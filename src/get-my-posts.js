#!/usr/bin/env node
import { getMyPosts } from "./linkedin.js";

try {
  const result = await getMyPosts({ count: Number(process.argv[2] || 10) });
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
