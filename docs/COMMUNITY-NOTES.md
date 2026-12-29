# Community notes

Readers can leave notes and suggestions on any section of the guide, vote them up or down, reply in threads and react with emoji. The notes live in a drawer that opens from a tab at the side of the page. This file is the contract between the page, the API and the database.

## Decisions

- **No sign-in.** A reader picks a display name. The server gives each browser an anonymous signed cookie, and that cookie is what owns a note, a vote or a reaction.
- **Notes are reader text, not guide text.** The drawer says so above the list. Notes never appear inside a chapter.
- **The page loads no library.** It talks to its own `/api` with `fetch` and listens for live updates with the browser's built-in `EventSource`.
- **Live updates are optional.** Without an Ably key the drawer checks for new notes every 20 seconds while it is open.
- **One level of threads.** A reply to a reply attaches to the same top-level note.
- **Opened from a file, the feature is off.** `index.html` opened from disk has no API, so the tab does not render.

## Layout

```
api/notes.js        GET list or counts, POST create, DELETE own note
api/vote.js         POST a vote
api/react.js        POST to toggle a reaction
api/report.js       POST a report
api/moderate.js     POST hide, unhide or delete (moderator token)
api/realtime.js     GET a short-lived Ably stream address
api/_lib/vocab.js   kinds, reactions, limits, section ids (the single source for all of them)
api/_lib/db.js      q(text, params) and setDb(fn)
api/_lib/http.js    json(), fail(), readJson(), origin check
api/_lib/identity.js  visitor cookie, IP hash, moderator check
api/_lib/text.js    cleaning and validating names and bodies
api/_lib/rate.js    rate limits
api/_lib/notes.js   the queries
api/_lib/realtime.js  publish to Ably, request a token
db/schema.sql       tables, safe to run twice
scripts/dev-server.mjs  local server on 127.0.0.1 only: page, public files and /api, with an in-memory Postgres; reads `.env.local` only when `WIA_USE_ENV_FILE=1`
src/shell/notes-drawer.html, src/js/ui/notes-drawer.js   the drawer
tests/api.test.mjs  API tests (node:test, in-memory Postgres)
tests/notes-e2e.mjs browser test of the drawer against the local server
```

Every API file exports Web-standard handlers named for the method: `export async function GET(request)` returning a `Response`. Vercel runs these as they are, and the tests call them directly.

## Vocabulary (`api/_lib/vocab.js`)

```js
export const KINDS = ['note', 'suggestion'];
export const REACTIONS = ['👍', '❤️', '💡', '🎯', '🤔', '😂', '🙏', '🎉'];
export const LIMITS = { nameMin: 2, nameMax: 32, body: 1500, reply: 1000, links: 2, requestBytes: 8192 };
export const REPORTS_TO_HIDE = 3;
export const SECTION_IDS = ['grown', 'what-is-ai', 'what-is-llm', 'lifecycle', 'history', 'compute', 'map', 'path',
  'neuron', 'descent', 'backprop', 'conv', 'diffusion', 'tokens', 'attention', 'heads', 'transformer', 'training',
  'reinforcement', 'reasoning', 'retrieval', 'harness', 'evals', 'interp', 'safety', 'people', 'terms'];
export const RATE = {
  post:    [{ per: 'visitor', max: 5, seconds: 600 }, { per: 'visitor', max: 30, seconds: 86400 }, { per: 'ip', max: 30, seconds: 600 }, { per: 'ip', max: 150, seconds: 86400 }],
  act:     [{ per: 'visitor', max: 60, seconds: 600 }, { per: 'ip', max: 240, seconds: 600 }],
  voteNote:[{ per: 'ip', max: 5, seconds: 86400 }],   // keyed by ip + note id: at most 5 votes a day on one note from one address
  report:  [{ per: 'visitor', max: 10, seconds: 86400 }, { per: 'ip', max: 20, seconds: 86400 }],
  stream:  [{ per: 'ip', max: 30, seconds: 600 }],     // GET /api/realtime
  modFail: [{ per: 'ip', max: 10, seconds: 3600 }],    // wrong moderator tokens
};
export const LIST_MAX = { notes: 200, repliesPerNote: 50 };
export const RESERVED_NAMES = ['jordan lawson', 'moderator', 'admin', 'administrator', 'author', 'staff'];
```

The page never repeats these lists. It reads kinds, reactions and limits from the `config` object in the `GET /api/notes` response, and takes section ids and titles from the contents menu. The browser test fails if the contents menu and `SECTION_IDS` differ.

## Identity

- Cookie `wia_v`, value `<uuid>.<signature>`, where the signature is the base64url HMAC-SHA256 of the uuid under `SESSION_SECRET`. Attributes: `HttpOnly; SameSite=Lax; Path=/; Max-Age=31536000`, plus `Secure` unless the request host is `localhost` or `127.0.0.1`.
- Every API response sets the cookie when the request had none or its signature was wrong.
- The reader's IP address is never stored. The address is taken from `x-real-ip`, else the first `x-forwarded-for` entry. An IPv6 address is reduced to its /64 prefix, an IPv4 address is used whole. Rate limits and report counts use the first 32 hex characters of SHA-256 of that address joined to `SESSION_SECRET`.
- Rate limits record the event first, then count the window including it, and refuse when the count is over `max`, so simultaneous requests cannot slip past. `limit` returns the seconds to wait, or nothing.
- A moderator is a request whose `x-mod-token` header equals `MOD_TOKEN`, compared as HMAC-SHA256 of both values under a random per-process key with `timingSafeEqual`, so length is not leaked. With no `MOD_TOKEN` set, nobody is a moderator. A non-empty token that does not match counts against `modFail`; over that limit every endpoint treats the caller as not a moderator and `POST /api/moderate` answers `429 rate_limited`.

## API

All bodies are JSON. Every response carries `Cache-Control: no-store`, except `GET /api/notes?counts=1`, which never sets a cookie and is cacheable. An error is `{ "error": { "code": "...", "message": "..." } }`.

Every `POST` and `DELETE` is refused with `403 bad_origin` unless the `Origin` header's host equals the request's host, with `415 bad_content_type` when it has a body whose content type is not `application/json`, and with `413 too_large` when the body is over 8192 bytes.

### Note shape

```json
{ "id": "42", "section": "neuron", "kind": "note", "author": "Ada", "body": "text",
  "createdAt": "2026-12-09T20:00:00.000Z", "score": 3, "myVote": 1,
  "reactions": [{ "emoji": "💡", "count": 2, "mine": true }],
  "mine": false, "hidden": false, "replies": [] }
```

`id` is a string. A reply has the same shape with no `replies` key. `reactions` lists only emoji with a count above zero, in `REACTIONS` order.

### `GET /api/notes?section=<id>`

`200 { section, notes, truncated, config: { kinds, reactions, limits }, you: { mod } }`. At most `LIST_MAX.notes` top-level notes come back, newest first, and at most `LIST_MAX.repliesPerNote` replies per note, oldest first; `truncated` is true when either cap cut something off. The page does its own sorting. A hidden note and everything under it is left out, unless the caller is a moderator, who gets it with `hidden: true`. `400 bad_section` for an id not in `SECTION_IDS`.

### `GET /api/notes?counts=1`

`200 { counts: { "<section>": n } }`, counting visible notes and visible replies under visible notes. Sections with none are left out. It does not read or set the visitor cookie, and is sent with `Cache-Control: public, s-maxage=60, stale-while-revalidate=600` so a shared cache can answer it.

### `POST /api/notes`

Body `{ section, kind, author, body, parentId?, website? }`. Returns `201 { note }`.

- `website` is a trap field that people never see. Anything in it gets `400 rejected`.
- `author` is cleaned (see Text rules) and must be 2 to 32 characters with at least 2 letters or digits (`\p{L}`, `\p{N}`): `400 bad_name`. A cleaned name whose lower-case form is in `RESERVED_NAMES` is also `400 bad_name`, unless the caller is a moderator.
- `body` is cleaned and must be 1 to 1500 characters, or 1 to 1000 for a reply: `400 bad_body`. More than 2 `http://` or `https://` links: `400 too_many_links`.
- `kind` must be in `KINDS`: `400 bad_kind`. A reply takes its parent's kind and ignores the one sent.
- `parentId` must be a visible note in the same section: `404 parent_not_found`. When the parent is itself a reply, the new note attaches to that reply's parent.
- Over a `post` limit: `429 rate_limited` with a `Retry-After` header in seconds.

### `DELETE /api/notes?id=<id>`

The author's own note only. Hides it with reason `author`. `200 { ok: true }`, `403 not_yours`, `404 not_found`.

### `POST /api/vote`

Body `{ noteId, value }` with value `1`, `-1` or `0` to clear. `200 { noteId, score, myVote }`. `400 bad_value`, `404 not_found` (also for a hidden note), `403 own_note` when voting on your own note, `429` over an `act` limit. A value of `1` or `-1` that changes the reader's stored vote also counts against `voteNote`, at most 5 a day on one note from one network address; clearing a vote (`0`) and repeating the same vote are never refused by it.

### `POST /api/react`

Body `{ noteId, emoji }`. Adds the reaction, or removes it when this reader already has it. `200 { noteId, reactions }`. `400 bad_emoji` for anything outside `REACTIONS`, `404 not_found`, `429` over an `act` limit.

### `POST /api/report`

Body `{ noteId }`. `200 { ok: true }`, the same whether or not this reader reported it before. When reports for a note come from 3 different network addresses (the `ip_hash` stored on each report) it is hidden with reason `reports`. `404 not_found`, `429` over a `report` limit.

### `POST /api/moderate`

Header `x-mod-token`. Body `{ noteId, action }` with action `hide`, `unhide` or `delete`. `200 { ok: true }`. `401 not_moderator`, `429 rate_limited` after too many wrong tokens, `400 bad_action`, `404 not_found`. `delete` removes the row and its replies for good.

### `GET /api/realtime`

`200 { enabled: false }` when `ABLY_API_KEY` is not set, Ably refuses, or the caller is over the `stream` limit. Otherwise `200 { enabled: true, url, expiresAt }`, where `url` is an Ably server-sent-events address carrying a token that can only subscribe to the notes channel and lasts one hour.

After every successful write the server publishes `{ type, section, noteId }` to the channel `what-is-ai:<VERCEL_ENV or "development">:notes`. `type` is one of `note`, `vote`, `reaction`, `hidden`. A failed or slow publish (over 1500 ms) is logged and never fails the request. The message carries no note text.

## Text rules (`api/_lib/text.js`)

- Normalise to NFC. Remove control characters other than a line break, and remove zero-width and direction-override characters.
- Also remove the blank-looking fillers U+3164, U+115F, U+1160 and U+FFA0, and cut any run of combining marks (`\p{M}`) longer than 2 down to 2, in names and bodies.
- Names: turn any run of white space into one space, then trim.
- Bodies: strip trailing spaces and tabs from each line, trim, and turn three or more line breaks in a row into two.
- Lengths are counted in code points after cleaning.
- The server stores plain text. The page puts it on screen with `textContent`, never as HTML. Links are made on the page with `createElement('a')`, only for `http:` and `https:`, with `rel="nofollow ugc noopener noreferrer"` and `target="_blank"`.

## Database (`db/schema.sql`)

```
notes       id bigint identity pk, section_id text, parent_id bigint null -> notes(id) on delete cascade,
            kind text, author_name text, visitor_id text, body text,
            created_at timestamptz default now(), hidden_at timestamptz null, hidden_reason text null
votes       note_id -> notes on delete cascade, visitor_id text, value smallint (-1 or 1), pk (note_id, visitor_id)
reactions   note_id -> notes on delete cascade, visitor_id text, emoji text, pk (note_id, visitor_id, emoji)
reports     note_id -> notes on delete cascade, visitor_id text, ip_hash text default '', pk (note_id, visitor_id)
rate_events actor text, action text, created_at timestamptz default now(), index (actor, action, created_at)
```

Indexes on `notes (section_id, created_at)` and `notes (parent_id)`. Every statement uses `if not exists`. All queries pass values as parameters.

## Environment

| Name | Used for | When missing |
|---|---|---|
| `DATABASE_URL` | Neon connection string | The API answers `503 no_database`. The local server uses an in-memory Postgres instead. |
| `SESSION_SECRET` | Signing the visitor cookie, hashing IPs. At least 32 characters | Missing or shorter: the API answers `503 not_configured`. The local server uses a fixed fake development value. |
| `MOD_TOKEN` | Moderator actions | Nobody is a moderator. |
| `ABLY_API_KEY` | Live updates | The drawer polls every 20 seconds. |

Production uses the Neon branch `main` and previews use the branch `develop`.

## The drawer

- **Tab.** A button fixed to the right edge of the window, labelled "Notes", with the number of notes on the section in view once there is at least one. At 600 px wide or less it is a pill 80 px above the bottom of the window, clear of the previous and next bar that chapters show on phones. It hides while it would cover one of the buttons in the opening. The same drawer also opens from the Notes button in the top bar, the Notes card on the path, and the "Add a note on this chapter" button at the end of each section, which opens it on that section. It is not rendered when the page is opened from a file.
- **Drawer.** Slides in from the right, `min(440px, 100vw)` wide and the full height of the window. The page behind stays scrollable on wide screens. `Esc` and the Close button close it and return focus to the tab. While closed it is `inert` and hidden from assistive technology.
- **Section.** A select with the same three groups and titles as the contents menu. It opens on the section in view and stays there until the reader changes it. A "Go to section" link scrolls the page to it.
- **List.** Filter chips All, Notes, Suggestions. Sort by Top (score, then newest) or Newest. Each note shows the author, a relative time, a kind badge, the body, up and down vote buttons around the score, reaction chips, and Reply, Report, and Delete on the reader's own notes. Replies sit under their note behind a left rule.
- **Composer.** Display name (remembered in `localStorage` as `wia-name`), a Note or Suggestion switch, a text box with a character counter, a row of emoji buttons that insert at the cursor, and Post. Errors show under the box in a live region.
- **Votes and reactions** change on screen at once and roll back if the server refuses.
- **Live updates.** On open the drawer asks `/api/realtime`. With an address it opens an `EventSource` and refetches the open section 500 ms after a message for that section. Without one, or after a stream error, it refetches every 20 seconds while the drawer is open and the tab is visible. A refetch keeps the reader's unsent text and scroll position.
- **Moderator.** A "Moderator" link at the foot of the drawer asks for the token and keeps it in `localStorage` as `wia-mod`. With a valid token each note gains Hide or Unhide, and Delete.

### Copy

| Where | Text |
|---|---|
| Above the list | Notes are written by readers. They are not part of the guide and have not been fact-checked. |
| Under the composer | Posting saves your display name and an anonymous cookie that ties your notes and votes to this browser. No account is needed. |
| Empty section | No notes on this section yet. Add the first one. |
| Placeholders | Display name. Add a note about this section. Suggest a change to this section. Write a reply. |
| `rate_limited` | You are posting quickly. Try again in a few minutes. |
| `bad_name` | Add a display name of 2 to 32 characters. |
| `bad_body` | Write something first, and keep it under the limit. |
| `too_many_links` | A note can hold up to 2 links. |
| `own_note` | You cannot vote on your own note. |
| Any other failure | That did not go through. Try again. |
| After a report | Reported. Thank you. |

All interface text follows `docs/CONTENT-GUIDE.md`.

## Firewall

One Vercel Firewall rule sits in front of the functions. It allows at most 600 requests a minute to any path under `/api/` from one IP address, counted in a fixed 60 second window. Past that it answers `429` without running a function or a database query. Pages outside `/api/` are not counted.

The rule is named "Rate limit the notes API". It is kept in the Vercel project under Firewall, not in this repository, so a copy of the project has to add it again. The limits in `RATE` are stricter and still apply to every request the firewall lets through.

The number is high so that a classroom sharing one address is not cut off. A drawer following live updates refetches its list at most once every 5 seconds, so 30 readers come to about 360 requests a minute. Vercel counts each of its regions separately.

## Moderating

Open the drawer, choose Moderator at the foot, and paste the value of `MOD_TOKEN` from the Vercel project's environment variables. Hide takes a note and its replies off the page and can be undone. Delete cannot be undone. Three reports from different network addresses hide a note without a moderator.
