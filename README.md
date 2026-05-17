# linkedin-official-mcp

Local MCP server for LinkedIn's official API.

This server intentionally avoids scraping, browser cookies, Voyager/internal APIs,
DM automation, profile crawling, and connection automation. It only uses LinkedIn
OAuth and documented API endpoints.

## Tools

| Tool | Purpose |
|---|---|
| `linkedin_auth_url` | Create a LinkedIn OAuth authorization URL |
| `linkedin_exchange_code` | Exchange the browser callback `code` for an access token |
| `linkedin_get_my_profile` | Read the authenticated member's basic OIDC profile |
| `linkedin_draft_post` | Create a LinkedIn post draft without publishing |
| `linkedin_publish_text_post` | Publish a user-approved text post |
| `linkedin_logout` | Delete the local token file |

## Required LinkedIn App Setup

Create an app in the LinkedIn Developer Portal and add these products/scopes:

- Sign In with LinkedIn using OpenID Connect: `openid profile email`
- Share on LinkedIn: `w_member_social`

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
[Environment]::SetEnvironmentVariable('LINKEDIN_MCP_TOKEN_FILE', "$env:USERPROFILE\.linkedin-official-mcp\token.json", 'User')
```

## Run

```powershell
node .\src\doctor.js
node .\src\server.js
```

## Security Model

- OAuth tokens are stored only in a local token file.
- The token file is never committed.
- Posting is a separate tool from drafting. Agents should call `linkedin_draft_post`
  first and only call `linkedin_publish_text_post` after explicit user approval.
- Do not add tools that scrape profiles, automate DMs, automate connection
  requests, or use browser cookies.

## MCP Client Example

```json
{
  "mcpServers": {
    "linkedin-official": {
      "command": "node",
      "args": ["C:/Users/ytkim/projects/linkedin-official-mcp/src/server.js"]
    }
  }
}
```
