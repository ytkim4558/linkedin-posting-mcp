# Security Model

This project is intentionally narrow.

## Allowed

- Official LinkedIn OAuth 2.0 flow.
- Official LinkedIn OpenID Connect userinfo endpoint.
- Official LinkedIn posting API.
- Local token storage.
- Draft-first workflow before publishing.

## Not Allowed

- Browser cookies such as `li_at`.
- Voyager/internal LinkedIn APIs.
- Scraping, crawling, or automated profile search.
- Automated DMs.
- Automated connection requests.
- Remote token storage.
- Publishing without the user approving the exact text.

## Token Handling

The access token is stored in:

```text
%USERPROFILE%\.linkedin-official-mcp\token.json
```

This file is local-only and must not be committed. Delete it with the
`linkedin_logout` tool when access is no longer needed.

## Why This Scope

LinkedIn's official APIs support publishing and basic authenticated profile
information. They do not provide a safe general-purpose API for editing profile
sections, reading full profile history, scraping people, or automating DMs.

For profile editing, use PDF/export input and generate copy-paste drafts.
For posts, use the official API after explicit user approval.
