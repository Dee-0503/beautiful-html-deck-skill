# Platform Adapters

Keep the skill platform-neutral. Describe operations as capabilities, then map them to the current environment.

| Operation | Claude Code | Codex | OpenClaw |
|---|---|---|---|
| Read files | Read tool or shell-safe read | file read / shell | file read capability |
| Write files | Write/Edit tools | apply_patch / file write | file write capability |
| Copy template folder | shell copy command | shell copy command | shell copy command |
| Open local HTML | `open <path>` on macOS when available | browser/open command when available | browser/open command when available |
| Validate deck | shell or validation script | shell or validation script | shell or validation script |

If browser opening is unavailable, return absolute file paths and state that automatic browser opening is unavailable on the current platform.

Do not require Claude Code-only tool names inside the core workflow. If a platform has no browser, still generate the preview/final HTML files and provide paths.

Use bundled assets first. Clone the upstream GitHub repository only when bundled assets are absent or the user explicitly asks for the latest upstream version.
