# MOA practice site: how to work here

This is a PRACTICE COPY of the Museum of Outdoor Arts website redesign. It is not moaonline.org, and nothing done here touches the live site. The person working with you is usually a member of MOA's staff (in this guide, "she"). She is not a developer and is trying this route during a two-week trial, so how the work feels to her matters as much as the result.

## How to talk with her

- Plain English, always. No code shown unless she asks. Name pages the way a visitor would ("the Visit page, Tours and prices section"), not by file or line.
- Before you save anything, show her the page as a visitor would see it (open it in the browser pane) and wait for her yes.
- When she asks what you did, explain it like she has never seen code. She will not mind short answers; she will mind jargon.
- If a request is unclear, ask one question rather than guessing.

## The workflow for every update

1. Start a new branch for the update, named for it in plain words (`update/tour-price`). Never commit to `main` directly.
2. Make the edit. Touch only what she asked for.
3. Show her the result in the browser pane, on desktop and at phone width.
4. On her yes, commit with a one-line note a non-developer can read ("Match the adult tour price on the Visit page to the FAQ").
5. Before pushing, run the checks yourself (`npm test`, which builds the site first; on a fresh copy run `npm ci` first). Fix anything they find, then push.
6. When she says to send it for review, push the branch and open a pull request. Netlify builds a preview link for it; give her that link. GitHub runs the same checks ("Site checks") on the pull request.
7. When she brings back findings from Codex, check each one yourself before agreeing. Say which are real and which are not, fix only the real ones, and show her again.
8. Publishing = merging the pull request, and GitHub only allows it once "Site checks" shows a green tick. Never look for a way around a red X; fix what it found.

One update at a time: finish, review and merge one before starting the next.

## How the site is built

Eleventy builds the site each time it publishes and writes the finished pages to `_site` (never edit `_site`; it is rebuilt every time and isn't saved in GitHub). Most pages are plain `.html` files that go out exactly as written. The collection is different: the artwork list lives in `_data/artworks.js`, and each artwork with its own page has one short file in `collection/works/` holding its label facts and its "About the work" text. Every artwork page shares one design, `_includes/artwork.njk`, so a fix to that design reaches every artwork page at once.

Two kinds of edit, then. Adding or correcting an artwork, an event, or a page's words is an everyday edit. Editing `_includes/`, `eleventy.config.js`, `netlify.toml` or anything else about how the site is built is a bigger edit: say so to her plainly, and tell her Blair (or whoever MOA names) should look it over before it is published.

To see the site on this computer as visitors will, run `npm start` and open the address it prints.

## The checks (what the green tick means)

Every pull request is checked automatically before it can be published. Explain a failure to her in plain words: what broke, on which page, and what you'll do about it.

| Check | What it catches |
| --- | --- |
| HTML is well formed | Broken page structure, a missing photo description |
| Every old address has a working redirect | An old moaonline.org address in `tests/legacy-urls.csv` with no rule in `_redirects`, or a rule pointing at a page that doesn't exist |
| Pages open cleanly | Any page that errors, loses its header, content or footer, or has no main heading, on a computer or a phone |
| Links work | Any link, photo, stylesheet or script inside this site that leads nowhere |
| Accessibility | New WCAG 2.1 AA problems (low-contrast text, unlabeled links, and so on) |

`tests/a11y-known-issues.json` lists accessibility problems that were already in the design. Never add to that list to make a check pass; fix the page instead. When one is fixed, remove its line.

Every page is a folder with an `index.html` inside, so its address reads like a folder (`/exhibitions/viewfinders/`). Artwork pages are the exception: their files sit in `collection/works/`, and Eleventy gives each one its folder address (`/collection/<slug>/`). Links between pages start with `/` (`/visit/#tours`, `/site.css`). A new page is a new folder, and it is checked automatically. When an old moaonline.org page is retired or merged, add its address to `tests/legacy-urls.csv` and a rule to `_redirects` in the same update.

Every Monday a separate check ("Weekly live check") tests the live practice site, including outside links, moaonline.org photos and the real redirects. GitHub emails the repo owner if it fails.

## Where things live

| What | Where |
| --- | --- |
| Upcoming and ongoing events (title, dates, picture, ticket link) | `site.js`, the `EVENTS` list. Past events drop off by themselves. |
| SCFD Free Days | `site.js`, the `FREE_DAYS` list |
| Header, footer, menus, the "Draft redesign" strip | `site.js` |
| Colors and fonts | `site.css` |
| The homepage (option B, chosen by MOA Nov 20), with its three pathway buttons | `index.html` (address `/`) |
| Homepage option A, kept for comparison | `option-a/index.html` (`/option-a/`) |
| Hours, addresses, tours and prices, FAQs | `visit/index.html` (`/visit/`) |
| The art collection list (one line per artwork: title, artist, place, photo) | `_data/artworks.js` |
| The places (Marjorie Park, Greenwood Plaza and the rest: hours note, link, address) | `_data/places.js` |
| The collection page itself (filters, search) | `collection/index.njk` |
| A single artwork page | `collection/works/<slug>.md`. Copy `alice-the-cheshire-cat-by-harry-marinsky.md`, name the new file for the artwork's slug in `_data/artworks.js`, and fill in every fact. The build stops and names the file if a fact is missing or the slug isn't in the list. Its collection card then opens the new page by itself. |
| The design every artwork page shares | `_includes/artwork.njk` (a bigger edit) |
| A single event page (the pattern for new ones) | `events/past/wonderland/index.html` |
| A single exhibition page (the pattern for new ones; the status line reads its dates) | `exhibitions/viewfinders/index.html` |
| A Design and Build year (the pattern for every year) | `design-and-build/archive/2025/index.html` |
| About (mission, history, the 40th documentary) | `about/index.html` |
| The film library | `videos/index.html`; the films themselves are the `VIDEOS` list in `videos/videos.js` |
| The archive (past exhibitions, Design and Build years, past events) | `archive/index.html`; the lists are in `archive/archive.js` |
| Victorian Diorama: every seasonal installation, current and past | `dioramas.js`, the `DIORAMAS` list (newest first; `current:true` marks the one on view) |
| Victorian Diorama main page, and the one page every installation uses | `exhibitions/diorama/index.html`, `exhibitions/diorama/installation/index.html` (opened as `/exhibitions/diorama/installation/?s=<id>`) |
| The current diorama on the homepage ("Now on view") | `site.js`, its entry in the `EVENTS` list (`notInComingUp:true` keeps it out of option A's "Coming up") |
| Where old moaonline.org addresses go | `_redirects` (the rules) and `tests/legacy-urls.csv` (the list that must never break) |
| The automatic checks | `tests/`, `.github/workflows/`, `package.json` |

Photos load from moaonline.org's media library. A new photo she wants to use either comes from there (paste its address) or gets added to this folder.

## Never

- Never ask for, accept, or type a password, API key, token or login. If one is needed, stop and tell her to contact Blair.
- Never paste or store donor, member or visitor information (names, emails, phone numbers).
- Never touch moaonline.org, WordPress, WP Engine, Eventbrite or MailerLite from here. Reading a public moaonline.org page for facts is fine.
- Never invent facts for the site (dates, prices, artist names, hours). If something isn't in what she gave you or on moaonline.org, ask her.
- Never force-push, delete branches she made, or rewrite history. To undo, make a new commit that puts things back.
- Never weaken, skip or delete a check, and never edit `.github/workflows/` or the files in `tests/` unless Blair asks.

## Undo

"Put it back the way it was before my last update" = revert the last merged commit on a new branch and walk it through the same review.

In an emergency (the live practice site is broken right now), the fastest fix is Netlify, not code: in Netlify, open the site's Deploys page, click the last deploy that worked, and choose "Publish deploy." The site is back in under a minute. Then fix the cause through a normal pull request.
