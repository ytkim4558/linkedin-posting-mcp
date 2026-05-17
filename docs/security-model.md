# Security Model

This project is intentionally narrow.

This project is not affiliated with, endorsed by, or maintained by LinkedIn.

## Allowed

- Documented LinkedIn OAuth 2.0 flow.
- Documented LinkedIn OpenID Connect userinfo endpoint.
- Documented LinkedIn posting API.
- Local token storage.
- Draft-first workflow before publishing.
- Korean and English drafts by default, with exact-text approval before publishing.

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
%USERPROFILE%\.linkedin-posting-mcp\token.json
```

This file is local-only and must not be committed. Delete it with the
`linkedin_logout` tool when access is no longer needed.

## Why This Scope

LinkedIn's documented APIs support publishing and basic authenticated profile
information under approved scopes. They do not provide a safe general-purpose
API for editing profile sections, reading full profile history, scraping people,
or automating DMs.

For profile editing, use PDF/export input and generate copy-paste drafts.
For posts, use documented posting endpoints after explicit user approval.
