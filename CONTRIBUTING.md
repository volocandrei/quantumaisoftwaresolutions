# Contributing

How to work in this repository.

---

## Before you start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Read [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) before your first
non-trivial change, and [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) before
your first visual one.

---

## The one command

```bash
npm run verify        # typecheck → lint → test → build
```

Run it before pushing. CI should run the same command, so a green local check
and a green pipeline cannot diverge.

---

## Code style

Prettier decides formatting. Do not argue with it, do not hand-format around it.

```bash
npm run format         # write
npm run format:check   # verify
```

### Comments explain _why_

The codebase has a specific convention and it is worth stating plainly:

> A comment that restates the code is noise. A comment that records **why** a
> non-obvious thing is the way it is, or **what breaks** if it changes, is the
> most valuable line in the file.

Real examples from this codebase:

```css
/* NOT display:none. This document runs an intro sequence that ends by setting
   "is-ready intro-done" on body, and the terrain reveal is part of it.
   Removing #stage from layout before first paint breaks that sequence. */
```

```ts
// Inline expression rather than a bare reference: React's contract is that
// the factory takes no arguments, and passing the function directly relies
// on that never changing.
```

If you fix something subtle, leave the reason behind. If you find a comment that
is wrong, fix it — a stale comment is worse than none.

### Naming and structure

- Components in `PascalCase.tsx`, one export per file.
- Hooks in `useThing.ts`, in `src/lib/`.
- Data modules in `src/data/`, named for what they hold.
- Prefer a longer, obvious name over a short, clever one.

### TypeScript

- `strict` is on and stays on.
- **No `any`.** It is a lint error. If you need an escape hatch, `unknown` plus
  a narrowing check.
- Types close to their data. `Service` lives in `data/services.ts`.
- No `@ts-ignore` or `@ts-expect-error` without a comment saying why and what
  would remove it.

---

## Linting

```bash
npm run lint
npm run lint:fix
```

**The build fails on errors, not on warnings.**

Three rules are relaxed, each with a reason in `.oxlintrc.json`:

| Rule                            | State | Why                                                                                          |
| ------------------------------- | ----- | -------------------------------------------------------------------------------------------- |
| `jsx-a11y/prefer-tag-over-role` | off   | Wrong for ARIA composite widgets. A listbox of styled buttons cannot be a `<select>`         |
| `react/no-array-index-key`      | warn  | Correct for static, never-reordered arrays. Left as a warning so new code is still looked at |
| `react/set-state-in-effect`     | warn  | Effects synchronising with route changes legitimately set state                              |

**Do not disable a rule to make a build pass.** If a rule must go, disable it in
`.oxlintrc.json` with a comment, not inline.

> **Why oxlint and not ESLint.** `typescript-eslint` declares a peer range of
> `typescript >=4.8.4 <6.1.0`; this project runs TypeScript 7 and no published
> release supports it. `--legacy-peer-deps` would be a hack around a genuine
> incompatibility. Revisit when the ecosystem catches up.

---

## Testing

```bash
npm test
npm run test:watch
```

The suite is weighted toward **data invariants**, not component snapshots. This
site's failure modes live in the content layer and they are silent — a broken
`related` slug renders a shorter list, duplicate descriptions cost a search
result, and neither throws.

**Add a test when you:**

- add a data module, or a cross-reference between two
- add a route, an alias, or a rule about which routes are indexable
- touch validation or the enquiry transport
- fix a content bug — the fix should include the assertion that would have
  caught it

**You do not need a test for:** a copy change, a colour, a spacing value.

---

## Adding content

All content is typed TypeScript in `src/data/`. No CMS.

### A service

1. Add the record to `src/data/services.ts`.
2. Optionally add a `serviceDepth.ts` override — otherwise it inherits its
   group's, which is usually correct.
3. That is it. It appears in the mega menu, the services index, its own page,
   the command palette, the footer, the sitemap and the route table
   automatically.
4. Run `npm test` — the suite checks its `related` slugs resolve and it has the
   fields a page needs.

### An article

1. Add it to `INSIGHTS` in `src/data/knowledge.ts`.
2. `related` must point at slugs that exist. `prerequisite` too.
3. `takeaways` go at the top of the page, not the bottom — a reader who only
   wants the conclusion should get it in fifteen seconds.

### The content rules

These are not style preferences. They are enforced, and one of them by a test:

> **Never invent a client name, a metric, a partnership, a certification, an
> award, a date or a result.**

Where a fact would go and is not known, mark it: `<Pending>` in a component,
`needsFigure: true` in the FAQ data, `verified: false` on a project.

A test asserts that no unverified project publishes a metric, a client name or
an outcome. **Do not weaken it.** A fabricated number on a case study is the
fastest way to lose a technical reader, and it costs the credibility of every
true statement next to it.

---

## Design changes

Read [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) first. The short version:

1. **White is the canvas.** Never fill a viewport with colour.
2. **Headings are near-black.** Nothing may mute them.
3. **Chromatic means "act on this."** Everything else takes its category colour.
4. **One focal point per section.**
5. **Never fade alone.** Combine opacity with translation, a mask, or a clip.
6. **Every effect must survive `prefers-reduced-motion` and `pointer: coarse`.**
7. **Nothing decorative that marks nothing.** An accent bar on every card marks
   no card.
8. **If a list has borders and a hover state but two words of content, it is a
   list.**

### Use the tokens

New values go in `src/styles/tokens.css` or they do not exist. A hand-set
`font-size: 15px` or `border-radius: 12px` will be found in the next design QA
and replaced.

### Stylesheet order matters

`src/main.tsx` enforces it:

```
tokens → base → components → systems → spatial → doctrine
       → colour → editorial → refine → chromatic
```

`chromatic.css` is last because it re-points background layer stacks earlier
files have set. `refine.css` is second to last because its corrections must beat
component defaults without specificity tricks. **Do not reorder these.**

---

## Security rules

Full model in [`docs/SECURITY.md`](docs/SECURITY.md).

1. **No secrets.** Every `VITE_` variable is inlined into the bundle at build
   time. There is no such thing as a private one.
2. **No `dangerouslySetInnerHTML`, `innerHTML`, `eval` or `new Function`.** All
   lint errors.
3. **Never log user input.** Not `console.log`, not `console.info`, not in an
   error message. A test asserts this for the enquiry form.
4. **Never show a stack trace to a visitor.** The error boundary handles this.
5. **A new external origin needs a CSP edit** in _both_ `public/_headers` and
   `vercel.json`, and an entry in
   [`docs/THIRD_PARTY_SERVICES.md`](docs/THIRD_PARTY_SERVICES.md).
6. **Client validation is not a control.** Anything the form validates, the
   endpoint must validate again.

---

## Dependencies

> **Do not add a dependency when the platform is sufficient.**

The OpenGraph image is a hand-written PNG encoder over `node:zlib` rather than
`sharp` — a native binary and a multi-megabyte install to draw some circles.
The prerenderer, sitemap, motion system and every diagram follow the same rule.

Before adding one, answer in the PR:

- What does the platform not do?
- How large is it, and its tree?
- Is it maintained?
- What does it add to the attack surface?
- What breaks if it is unmaintained in two years?

---

## Branching and commits

```
main                 always deployable
feat/short-name      features
fix/short-name       fixes
docs/short-name      documentation
```

Commit messages: imperative mood, explain **why** in the body when it is not
obvious.

```
Strip dead fetches from the vendored hero document

The hidden #stage carries two 300KB photographs and a 40KB font. Our
override hides it with opacity:0 rather than display:none, because
display:none breaks the intro sequence — but opacity:0 still fetches.
648KB was downloading eagerly on the critical path for content nobody
has ever seen.
```

---

## Pull requests

Include:

- **What changed** and **why.**
- Screenshots for visual changes — **light and dark, desktop and mobile.**
- `npm run verify` passing.
- A `CHANGELOG.md` entry for anything meaningful.

### Checklist

```
[ ] npm run verify passes
[ ] Tested at 390, 768 and 1440
[ ] Tested in dark mode
[ ] Keyboard operable; focus visible
[ ] prefers-reduced-motion respected
[ ] No new dependency, or it is justified in the description
[ ] No invented facts
[ ] Comments explain why, not what
[ ] CHANGELOG updated
```

---

## Reporting a security issue

Do not open a public issue.

> **REQUIRES REVIEW:** a security contact address has not been established. See
> [`docs/SECURITY.md`](docs/SECURITY.md#13-reporting-a-vulnerability).
