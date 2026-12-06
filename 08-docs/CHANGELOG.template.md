---
doc: changelog
kind: template
copy-to: CHANGELOG.md
read-when: scaffolding (Phase 7 of the startup guide); preparing a release. Delete this front matter block when copying.
---

<!--
HOW THIS FILE IS MAINTAINED
- Format: Keep a Changelog (https://keepachangelog.com) + Semantic Versioning (git-workflow.md §4).
- At release time, generate a draft from Conventional Commits since the last tag (`pnpm release:notes`,
  which runs git-cliff with the repo's cliff.toml), then EDIT it:
    · write for users/stakeholders: what changed for them, not which files changed;
    · merge related commits into one line; drop refactor/test/chore/ci noise;
    · link feature names to their feature-plan when useful.
- Mapping from commit types: feat → Added (or Changed if it alters existing behavior) · fix → Fixed ·
  perf → Changed · BREAKING CHANGE → a "⚠ Breaking" line at the top of the version · security fixes →
  Security · removals → Removed.
- "Unreleased" collects merged work between releases (optional to keep updated by hand).
- Never put secrets, customer names or internal incident details here.
Delete this comment block when copying.
-->

# Changelog

All notable changes to <Product name> are listed here.
Versions follow [Semantic Versioning](https://semver.org); the format follows
[Keep a Changelog](https://keepachangelog.com).

## [Unreleased]

### Added
- <New capability, in user terms.>

### Fixed
- <Bug that users could notice.>

## [0.1.0] - <YYYY-MM-DD>

First release: the foundation.

### Added
- Accounts: sign-up with email verification, sign-in with <enabled methods>, password reset, two-factor
  authentication for platform staff.
- Organizations: create an organization, invite members, assign roles.
- <Each [v1] feature shipped in this release, one line each.>

<!--
Sections per version, only when non-empty, in this order:
### ⚠ Breaking   ### Added   ### Changed   ### Deprecated   ### Removed   ### Fixed   ### Security
-->

[Unreleased]: <repo-url>/compare/v0.1.0...HEAD
[0.1.0]: <repo-url>/releases/tag/v0.1.0
