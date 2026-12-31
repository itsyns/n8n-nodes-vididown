# n8n-nodes-vididown

An [n8n](https://n8n.io) community node for [VidiDown](https://vididown.com). Give it a public video link and get back the transcript, structured notes, the text shown on screen, or a full breakdown of the video.

[Installation](#installation) · [Credentials](#credentials) · [Operations](#operations) · [Example workflows](#example-workflows) · [Limits](#limits) · [Resources](#resources)

## Installation

In n8n, open **Settings > Community nodes > Install**, enter `n8n-nodes-vididown` and confirm. n8n's guide: [Install community nodes](https://docs.n8n.io/integrations/community-nodes/installation/).

## Credentials

1. Create an account at <https://vididown.com/account>.
2. The API needs a paid plan: the $5 Starter Pack (150 credits that do not expire), Pro or Builder. See [pricing](https://vididown.com/pricing). The free sign-up credits work on the website only.
3. Create an API key on the account page. It starts with `vd_live_`.
4. In n8n, add a **VidiDown API** credential and paste the key. n8n tests it when you save.

## Operations

| Operation | What you get | Credits on the Starter Pack |
|---|---|---|
| **Extract Transcript** | `transcript.txt`, timed segments and subtitles, and the post details in `post_meta` where the platform gives them | From 1, by length and language |
| **Extract Notes** | `markdown_note`, `notes` with chapters and flashcards, and `on_screen_text` | 1 |
| **Tear Down Video** | `teardown` (hook, shots, rewrites), `telemetry` (cuts, pace, loudness), `transcript` and `markdown_brief` | 3 |
| **Save to Swipe Vault** | A permanent copy of a video that an earlier step prepared, with a share link in `item.share_url` | None |
| **Get Usage** | The active plan and the credits left | None |

Optional settings, under **Additional Fields**:

- **Language:** the language spoken in the video. Arabic dialects have their own codes, such as `ar-MA` for Moroccan Darija and `ar-EG` for Egyptian.
- **Arabic Script:** write Arabic speech in Arabic letters or in Latin letters (Arabizi).
- **Notes Focus:** what the notes should concentrate on, such as `recipe and shopping list`.
- **Webhook URL:** for long videos. The node returns at once, and VidiDown sends the result to this address, signed in the `X-VidiDown-Signature` header.

The node also works as a tool for n8n's **AI Agent**.

## Supported links

- Instagram Reels, video posts and carousels
- TikTok videos and photo slideshows
- Facebook videos, Reels and Meta Ad Library ads
- X videos
- YouTube: transcripts and notes from public captions only
- Direct HTTPS links to a media file, such as `.mp4`, `.mp3` or `.wav`

## Example workflows

Import a file from [`workflows/`](https://github.com/itsyns/n8n-nodes-vididown/tree/main/workflows) into n8n. Each one has setup notes on the canvas.

- `ig-reels-to-sheets.json`: transcribe a Google Sheet of video links and write each transcript to its row.
- `competitor-teardown-to-notion.json`: send a video link to a webhook and get the brief as a Notion page.
- `meta-ad-library-to-vault.json`: send a Meta Ad Library link and keep the ad, with its breakdown, in your Swipe Vault.

## Limits

- Public posts only. Private accounts, Stories and videos that are still live do not work.
- A `download_url` in a result works for 10 minutes, and a prepared job for 30 minutes.
- VidiDown is independent. It is not affiliated with Instagram, TikTok, Facebook, Meta, X or YouTube. Use it for content you have the right to use.

## Compatibility

Built and checked with n8n's node tools 1.7 and loaded with n8n 2.50's node loader. It has no runtime dependencies.

## Resources

- [VidiDown API reference](https://vididown.com/api-docs)
- [VidiDown MCP server](https://vididown.com/mcp-server)
- [Output examples](https://vididown.com/examples)
- [Changelog](https://github.com/itsyns/n8n-nodes-vididown/blob/main/CHANGELOG.md)

## License

[MIT](LICENSE)
