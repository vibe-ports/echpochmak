# Echpochmak

Echpochmak is a native desktop Git client for macOS and Linux. Explore the commit graph, open linked worktrees, and drag commits into a rebase plan you can review before applying it.

Already using Sourcetree or GitKraken? Open the same checkout and try staging a fix or reordering a branch. [Switching guide](https://echpochmak.dev/switching/)

[Project page](https://echpochmak.dev/) · [Preview pricing](https://echpochmak.dev/#pricing) · [Download Preview 4](https://github.com/vibe-ports/echpochmak/releases/tag/v0.1.0-preview.4) · [Send feedback](https://github.com/vibe-ports/echpochmak/issues)

## Install the preview

Install Git before opening Echpochmak.

| Platform | Download | Installation |
| --- | --- | --- |
| macOS 14 or later on Apple Silicon | `Echpochmak-macOS-arm64.dmg` | Open the image and drag Echpochmak to Applications. A ZIP of the same app is also available. |
| Linux on Intel or AMD (64-bit) | `Echpochmak-x86_64.AppImage` | Make the file executable and open it. |
| Linux on ARM64 | `Echpochmak-aarch64.AppImage` | Make the file executable and open it. |

The macOS preview uses an ad-hoc signature and has no Apple notarization. Each download has a matching SHA-256 checksum on the release page.

Follow the platform guide to verify the checksum and open your first checkout. [macOS first launch](https://echpochmak.dev/switching/#mac-install) · [Linux first launch](https://echpochmak.dev/switching/#linux-install)

## Draft a rebase with Codex

Open an interactive rebase and select **Copy Plan for Codex**. Ask the Echpochmak skill to group fixups or reword a commit. Copy its JSON reply and select **Paste Proposal**. Review the changes before selecting **Apply Rebase**. Both desktop clients use this workflow with your existing Codex session. [Skill](skills/echpochmak-rebase/SKILL.md) · [Setup and example](https://echpochmak.dev/switching/#codex-rebase)

## Inside the app

Choose **Repository → Online Author Avatars** to enable author photos in history and commit details. The macOS viewer also shows them in file history, Blame, and hosted collaboration views. [Avatar sources and preferences](https://echpochmak.dev/switching/#avatars)

Save a file or switch branches in a terminal. The open workspace updates automatically on macOS and Linux. For a manual reread, use **Repository → Refresh**. Use **Fetch** to check a remote.

On macOS, open a changed file and choose **Blame**. Select an earlier revision to see the source at that point, or double-click the attribution beside a line to jump to its origin. [File history and blame guide](https://echpochmak.dev/switching/#blame)

The macOS workspace uses SwiftUI, AppKit, and SwiftTerm. It includes a searchable commit graph, interactive rebase, worktrees, a repository terminal, and split and inline diffs with hunk and line staging.

The GTK 4 Linux preview includes commit history, staging, linked worktrees, and a reorderable rebase plan. Both apps use a Go helper and your system Git.

## Feedback

For a bug report, include your operating system, CPU architecture, preview version, and steps to reproduce it. [Open a GitHub issue](https://github.com/vibe-ports/echpochmak/issues/new).

## Publish a website update

The production site uses Cloudflare Pages Direct Upload. GitHub Releases hosts the installers and checksums.

1. Sign in to Wrangler with access to the `echpochmak` Pages project.
2. Update the published site files in `docs/`.
3. Run `wrangler pages deploy docs --project-name=echpochmak --branch=main` from the repository root.
4. Check the pricing and download links at [echpochmak.dev](https://echpochmak.dev/).
