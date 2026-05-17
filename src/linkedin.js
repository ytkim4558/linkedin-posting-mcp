import { getConfig, missingConfig } from "./config.js";
import { readToken, writeToken } from "./token-store.js";

const AUTH_URL = "https://www.linkedin.com/oauth/v2/authorization";
const TOKEN_URL = "https://www.linkedin.com/oauth/v2/accessToken";
const USERINFO_URL = "https://api.linkedin.com/v2/userinfo";
const POSTS_URL = "https://api.linkedin.com/rest/posts";
const API_VERSION = "202506";

export function buildAuthUrl({ state, scopes, includeReadPosts = false } = {}) {
  const config = getConfig();
  const missing = missingConfig(config);
  if (missing.length) {
    throw new Error(`Missing LinkedIn config: ${missing.join(", ")}`);
  }

  const scope = scopes || `openid profile email w_member_social${includeReadPosts ? " r_member_social" : ""}`;
  const url = new URL(AUTH_URL);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", config.clientId);
  url.searchParams.set("redirect_uri", config.redirectUri);
  url.searchParams.set("scope", scope);
  url.searchParams.set("state", state || randomState());
  return url.toString();
}

export async function exchangeCode({ code }) {
  if (!code) throw new Error("code is required");
  const config = getConfig();
  const missing = missingConfig(config);
  if (missing.length) {
    throw new Error(`Missing LinkedIn config: ${missing.join(", ")}`);
  }

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: config.redirectUri,
    client_id: config.clientId,
    client_secret: config.clientSecret,
  });

  const token = await linkedInRequest(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  await writeToken(token);
  return redactToken(token);
}

export async function getMyProfile() {
  const token = await requireToken();
  return linkedInRequest(USERINFO_URL, {
    headers: { Authorization: `Bearer ${token.access_token}` },
  });
}

export async function getMyPosts({ count = 10, start = 0, viewContext = "AUTHOR" } = {}) {
  const token = await requireToken();
  const profile = await getMyProfile();
  if (!profile.sub) throw new Error("LinkedIn userinfo response did not include sub");

  const url = new URL(POSTS_URL);
  url.searchParams.set("author", `urn:li:person:${profile.sub}`);
  url.searchParams.set("q", "author");
  url.searchParams.set("count", String(Math.min(Math.max(Number(count) || 10, 1), 100)));
  url.searchParams.set("start", String(Math.max(Number(start) || 0, 0)));
  url.searchParams.set("sortBy", "LAST_MODIFIED");
  url.searchParams.set("viewContext", viewContext);

  return linkedInRequest(url.toString(), {
    headers: {
      Authorization: `Bearer ${token.access_token}`,
      "LinkedIn-Version": API_VERSION,
      "X-Restli-Protocol-Version": "2.0.0",
      "X-RestLi-Method": "FINDER",
    },
  });
}

export async function publishTextPost({ text, visibility = "PUBLIC" }) {
  if (!text || !text.trim()) throw new Error("text is required");
  const token = await requireToken();
  const profile = await getMyProfile();
  if (!profile.sub) throw new Error("LinkedIn userinfo response did not include sub");

  const body = {
    author: `urn:li:person:${profile.sub}`,
    commentary: text.trim(),
    visibility,
    distribution: {
      feedDistribution: "MAIN_FEED",
      targetEntities: [],
      thirdPartyDistributionChannels: [],
    },
    lifecycleState: "PUBLISHED",
    isReshareDisabledByAuthor: false,
  };

  return linkedInRequest(POSTS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token.access_token}`,
      "Content-Type": "application/json",
      "LinkedIn-Version": API_VERSION,
      "X-Restli-Protocol-Version": "2.0.0",
    },
    body: JSON.stringify(body),
  });
}

export function draftPost({ topic, audience, tone = "professional", language = "both" }) {
  if (!topic) throw new Error("topic is required");
  void tone;
  const normalizedLanguage = language.toLowerCase();
  const target = audience || "support engineering and cloud analytics network";

  const ko = [
    `최근 ${topic}을 정리하면서, 지원 엔지니어링 업무에서 AI 워크플로가 실제로 도움이 되는 지점을 다시 확인했습니다.`,
    "",
    "핵심은 자동화 자체보다 검증 가능한 흐름이었습니다.",
    "- 공식 문서와 URL이 실제 존재하는지 확인",
    "- 유사 문서와 과거 티켓을 함께 검색",
    "- 답변 초안이 고객 상황에 맞는지 검증",
    "- 케이스 aging, 누락 단계, 에스컬레이션 필요 여부를 주기적으로 점검",
    "",
    "이런 규칙을 persona와 MCP 기반 도구로 묶으면, 반복적인 고객지원 판단을 더 일관되게 만들 수 있습니다.",
    "",
    "#OpenSearch #AWS #SupportEngineering #AIWorkflow #MCP",
  ].join("\n");

  const en = [
    `I recently revisited ${topic} and how AI workflows can support real support engineering work.`,
    "",
    `The useful part was not automation for its own sake, but a verifiable workflow for ${target}:`,
    "- checking whether official URLs actually exist",
    "- searching similar docs and prior tickets",
    "- validating whether a drafted answer fits the customer context",
    "- monitoring case aging, missing steps, and escalation readiness",
    "",
    "Turning those rules into personas and MCP-based tools makes repeated support decisions more consistent.",
    "",
    "#OpenSearch #AWS #SupportEngineering #AIWorkflow #MCP",
  ].join("\n");

  if (normalizedLanguage.startsWith("ko")) return ko;
  if (normalizedLanguage.startsWith("en")) return en;

  return [
    "[KO]",
    ko,
    "",
    "---",
    "",
    "[EN]",
    en,
  ].join("\n");
}

async function requireToken() {
  const token = await readToken();
  if (!token?.access_token) {
    throw new Error("LinkedIn token not found. Run linkedin_auth_url, approve in browser, then linkedin_exchange_code.");
  }
  return token;
}

async function linkedInRequest(url, options) {
  const response = await fetch(url, options);
  const text = await response.text();
  const contentType = response.headers.get("content-type") || "";
  const data = text && contentType.includes("application/json") ? JSON.parse(text) : text;

  if (!response.ok) {
    throw new Error(`LinkedIn API ${response.status}: ${typeof data === "string" ? data : JSON.stringify(data)}`);
  }

  return data || { status: response.status, id: response.headers.get("x-restli-id") || null };
}

function randomState() {
  return crypto.randomUUID().replace(/-/g, "");
}

function redactToken(token) {
  return {
    access_token: token.access_token ? `${token.access_token.slice(0, 8)}...redacted` : undefined,
    expires_in: token.expires_in,
    scope: token.scope,
  };
}
