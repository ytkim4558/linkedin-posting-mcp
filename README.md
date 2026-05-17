# linkedin-posting-mcp

Unofficial local MCP server for LinkedIn posting workflows.

This project is not affiliated with, endorsed by, or maintained by LinkedIn.
It intentionally avoids scraping, browser cookies, Voyager/internal APIs, DM
automation, profile crawling, and connection automation. It only targets
documented LinkedIn OAuth/profile/posting endpoints and keeps tokens local.

## Tools

| Tool | Purpose |
|---|---|
| `linkedin_auth_url` | Create a LinkedIn OAuth authorization URL |
| `linkedin_exchange_code` | Exchange the browser callback `code` for an access token |
| `linkedin_get_my_profile` | Read the authenticated member's basic OIDC profile |
| `linkedin_get_my_posts` | Read recent posts from the authenticated member when `r_member_social` is available |
| `linkedin_draft_post` | Create Korean and English LinkedIn post drafts without publishing |
| `linkedin_publish_text_post` | Publish a user-approved text post |
| `linkedin_logout` | Delete the local token file |

## Required LinkedIn App Setup

Create an app in the LinkedIn Developer Portal and add these products/scopes:

- Sign In with LinkedIn using OpenID Connect: `openid profile email`
- Share on LinkedIn: `w_member_social`
- Optional post-reading test: `r_member_social`

Set an authorized redirect URL such as:

```text
http://localhost:3000/callback
```

## Environment

Set these user environment variables:

```powershell
[Environment]::SetEnvironmentVariable('LINKEDIN_CLIENT_ID', '<client-id>', 'User')
[Environment]::SetEnvironmentVariable('LINKEDIN_CLIENT_SECRET', '<client-secret>', 'User')
[Environment]::SetEnvironmentVariable('LINKEDIN_REDIRECT_URI', 'http://localhost:3000/callback', 'User')
```

Optional:

```powershell
[Environment]::SetEnvironmentVariable('LINKEDIN_MCP_TOKEN_FILE', "$env:USERPROFILE\.linkedin-posting-mcp\token.json", 'User')
```

## Run

```powershell
node .\src\doctor.js
node .\src\auth-url.js --read-posts
node .\src\exchange-code.js "<callback-code>"
node .\src\get-my-posts.js 10
node .\src\server.js
```

If LinkedIn rejects `r_member_social`, the app can still draft and publish
approved posts, but it cannot read previous posts for tone analysis through the
official API.

## Security Model

- OAuth tokens are stored only in a local token file.
- The token file is never committed.
- Posting is a separate tool from drafting. Agents should call `linkedin_draft_post`
  first and only call `linkedin_publish_text_post` after explicit user approval.
- Drafts should include both Korean and English versions by default. Publish only
  the exact version explicitly approved by the user.
- Do not add tools that scrape profiles, automate DMs, automate connection
  requests, or use browser cookies.

## MCP Client Example

```json
{
  "mcpServers": {
    "linkedin-posting": {
      "command": "node",
      "args": ["C:/Users/ytkim/projects/linkedin-posting-mcp/src/server.js"]
    }
  }
}
```
