# n8n-nodes-vididown

Official n8n community node and ready-to-import workflow templates for **VidiDown AI Studio** (<https://vididown.com/api-docs>).

Extract clean transcripts (TXT/SRT/Short-SRT/VTT/CSV), post metadata (`caption`, `#hashtags`, uploader, views, likes), **Video-to-Notes** (timestamped `chapters` & `flashcards` in Notion/Obsidian Markdown), burned-in on-screen text (OCR), FFmpeg scene-cut & audio telemetry, multimodal Video Teardowns, and optional Swipe Vault archives from:
- Instagram Reels, video posts & carousels
- TikTok videos, photo slideshows & short share links
- Facebook videos, Reels & **Meta Ad Library** (`facebook.com/ads/library/?id=...`)
- X (Twitter) videos & completed broadcasts
- YouTube (public caption transcripts & structured notes only, `include_teardown: false`)
- Direct HTTPS media URLs (`.mp4`, `.mov`, `.webm`, `.mp3`, `.wav`, `.m4a`)

### What's New in v1.1.0
- **Extract Notes operation:** returns structured Markdown notes, timestamped `chapters`, and study `flashcards`.
- **Moroccan Darija & 12 Arabic dialect hints + Arabizi toggle:** pass `language="ar-MA"` / `"ar-MA-latn"` / `"ar-DZ"` / `"ar-TN"` / `"ar-EG"` / `"ar-AE"` / `"ar-LB"` / `"ar-MSA"` and optional `script: "arabic" | "arabizi"`.
- **Async callback webhooks (`webhookUrl`):** returns `202 Accepted` and POSTs the signed JSON result with `X-VidiDown-Signature: sha256=...`.
- **Direct media URLs:** pass any public HTTPS `.mp4`, `.mp3`, or `.wav` URL directly.

*Note: `saveVault` is optional and requires Swipe Vault storage to be enabled on the server.*

## Setup

1. Create an account at <https://vididown.com/account>, activate a paid plan (\$5 Starter Pack, \$9.99/mo Pro, or \$29/mo Builder — sign-up credits are for web tools only), and mint an API key (`vd_live_...`).
2. Either build and install `n8n-nodes-vididown` as a community node, OR import any template in `workflows/` directly using n8n's built-in HTTP Request node with Header Auth (`Authorization: Bearer vd_live_...`).

## Ready-to-Import Workflows

- `workflows/ig-reels-to-sheets.json` — Extract spoken transcripts from Reels/TikToks
- `workflows/competitor-teardown-to-notion.json` — Webhook → Full AI Video Teardown + OCR Markdown brief
- `workflows/meta-ad-library-to-vault.json` — Meta Ad Library URL → Teardown → Optional Swipe Vault share link

## Links
- REST API docs: <https://vididown.com/api-docs>
- Hosted MCP server: <https://vididown.com/mcp-server>
- Darija & Arabizi Studio: <https://vididown.com/darija-video-transcript-generator>
- Output examples: <https://vididown.com/examples>
