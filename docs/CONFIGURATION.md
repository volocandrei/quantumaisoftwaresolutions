# Configuration

Every knob on the Quantum AI platform, what it does, and what happens when it is
wrong.

---

## Environment variables

Defined in `.env.example`, read through `src/lib/site.ts`, and consumed by both
the application and the build scripts.

> **Every variable here is public.** Vite inlines `VITE_`-prefixed values into
> the bundle at build time — they are string literals in a file anyone can read.
> There is no such thing as a private `VITE_` variable. See
> [`SECURITY.md`](SECURITY.md#2-secrets).

`readEnv` in `site.ts` falls back from `import.meta.env` to `process.env`,
because the prerenderer and the test suite import the module from plain Node
where `import.meta.env` does not exist.

### `VITE_SITE_ORIGIN`

|             |                                                                                               |
| ----------- | --------------------------------------------------------------------------------------------- |
| **Default** | The deployment's own production hostname, else `https://quantumaisoftwaresolutions.com`       |
| **Format**  | Absolute origin, **no trailing slash** (stripped defensively)                                 |
| **Used by** | Canonical URLs, OpenGraph `og:url` and `og:image`, JSON-LD `@id`, `sitemap.xml`, `robots.txt` |

Set per environment:

```
production   https://quantumaisoftwaresolutions.com
preview      https://<branch>.<project>.vercel.app
local        http://localhost:5173
```

**If it is wrong:** a preview deployment advertising the production canonical
gets de-duplicated away by crawlers. A production deployment advertising a
preview canonical is worse — it hands your ranking to a temporary URL.

**Resolution order.** `VITE_SITE_ORIGIN`, then the deployment's own production
hostname (`VERCEL_PROJECT_PRODUCTION_URL`), then the intended domain. The middle
step exists because the last one was actively harmful rather than merely
incomplete: the site shipped live with every page declaring a canonical on a
hostname that had **no DNS record at all**. A canonical pointing at a
non-existent host tells a crawler the authoritative copy of the page is
somewhere it cannot fetch, which is worse than publishing no canonical.

The platform's _production_ hostname is used rather than the per-deployment one
— `VERCEL_URL` changes on every push and would make each deployment claim a
different canonical, which is the de-duplication problem above in a new costume.
`vite.config.ts` copies the value onto the prefixed name so the browser bundle
and the prerendered `<head>` cannot disagree.

**It is self-correcting.** Set `VITE_SITE_ORIGIN` the day a real domain is
pointed here and it takes precedence; nothing else needs changing.

> **REQUIRES REVIEW:** the production domain is still unconfirmed. The build
> prints a warning naming the origin it used whenever the fallback is in play.

### `VITE_CONTACT_ENDPOINT`

|             |                                                          |
| ----------- | -------------------------------------------------------- |
| **Default** | _(empty)_                                                |
| **Format**  | Absolute or root-relative URL accepting `POST` with JSON |
| **Used by** | `src/lib/enquiry.ts`                                     |

**Empty is a supported state, not a broken one.** The form validates fully and
tells the visitor plainly that submission is not configured, offering
`VITE_CONTACT_EMAIL` instead. It does not fake a success.

**Unless `VITE_CONTACT_EMAIL` is also unset.** With no endpoint _and_ no
published address there is nowhere for an enquiry to go, and the form now says
exactly that instead of opening a mail client addressed to a reserved domain.
Handing someone a `mailto:` to `example.com` is the worst outcome available:
their client opens, they press send, they believe they have contacted you, and
the bounce arrives in their inbox rather than yours. See
`CONTACT_IS_PLACEHOLDER` in `src/lib/site.ts`.

> If you point this at a **third-party origin**, add that origin to `connect-src`
> in **both** `public/_headers` and `vercel.json` or the request is blocked. That
> friction is deliberate.

#### Choosing an endpoint

This is a product and infrastructure decision, not a UI one. The three options
fail in different directions:

| Option                                   | Gets you                                                                                      | Costs you                                                                                                                    |
| ---------------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **`mailto:`**                            | Zero infrastructure, works offline                                                            | Hands the visitor an unformatted draft in whatever client their OS opens; you can never tell how many abandoned at that step |
| **Form service** (Formspree, Basin)      | Running in minutes, no backend to keep alive                                                  | A third party holds enquiry contents; per-submission cost at volume; a CSP edit                                              |
| **Serverless function** (`/api/enquiry`) | Full control over storage, notification and spam handling; nothing leaves your infrastructure | Something to deploy and maintain                                                                                             |

Whatever you choose **must re-validate every field, re-enforce every length
limit, and rate-limit by IP.** The client validation is a usability feature —
anyone can POST directly with `curl`.

#### Payload shape

```json
{
  "intents": ["LLM OS", "AI Agents"],
  "name": "…",
  "company": "…",
  "email": "…",
  "budget": "…",
  "timeline": "…",
  "detail": "…",
  "source": "https://origin-the-form-was-served-from"
}
```

The honeypot field is stripped before sending. A honeypot hit resolves silently
and never reaches the network.

### `VITE_CONTACT_EMAIL`

|             |                                             |
| ----------- | ------------------------------------------- |
| **Default** | `hello@example.com`                         |
| **Used by** | Contact page fallback, form failure message |

Published in the HTML, so use a role address that can absorb spam rather than a
person's inbox.

> **REQUIRES REVIEW:** replace the placeholder before launch.

---

## Feature flags

There are none, and that is deliberate — flags that never get removed become
permanent branching. The one runtime condition is `FORM_ENABLED`, derived from
whether `VITE_CONTACT_ENDPOINT` is set.

---

## Tuning

### Motion

`src/styles/tokens.css`:

| Token                                | Default       | Effect of changing                                         |
| ------------------------------------ | ------------- | ---------------------------------------------------------- |
| `--chroma-cycle`                     | `14s`         | Spectrum rotation. **Faster reads as a gaming peripheral** |
| `--d-fast` / `--d-base` / `--d-slow` | 140/240/420ms | All transitions                                            |
| `--d-reveal`                         | `700ms`       | Scroll-triggered entry                                     |

`src/styles/spatial.css`:

| Token         | Default  | Effect                                                                     |
| ------------- | -------- | -------------------------------------------------------------------------- |
| `--tilt-max`  | `4.5deg` | **Past ~6deg cards stop reading as surfaces** and text gets harder to read |
| `--tilt-lift` | `10px`   | Z-lift on hover                                                            |
| `--aurora`    | `0.26`   | **Past ~0.5 it becomes a gradient background** rather than light in a room |

Damping for the 3D scenes is `0.08` per frame in `src/lib/useSpatial.ts`. Higher
tracks the cursor more tightly and loses the sense of mass.

### The 3D hero grade

`scripts/prepare-hero.mjs`:

```css
filter: saturate(0.26) brightness(2.35) contrast(0.55) hue-rotate(185deg);
```

**`brightness` is the value that decides whether the hero reads as bright.** It
must stay high — 0.52 sank the terrain into the sky entirely. The sky is a CSS
background on `body` and `#hero`, not WebGL, which is why both are overridden
separately from the canvas filter.

### Composition

`--u-canvas` (default `1200`, `1000` below 960 px) is the proportional canvas
the homepage hero is measured against. Raising it makes the whole hero
composition smaller as one picture.

---

## Build configuration

| File               | Governs                                                                          |
| ------------------ | -------------------------------------------------------------------------------- |
| `vite.config.ts`   | Bundling. Deliberately minimal                                                   |
| `vitest.config.ts` | Test environment, kept separate so test plugins never enter the production graph |
| `tsconfig.json`    | `strict`, ES2023 lib, `verbatimModuleSyntax`                                     |
| `.oxlintrc.json`   | Lint rules, with reasons for each relaxation                                     |
| `.prettierrc.json` | Formatting                                                                       |
| `public/_headers`  | Security headers — Netlify, Cloudflare Pages                                     |
| `vercel.json`      | Security headers — Vercel                                                        |

> `public/_headers` and `vercel.json` carry the **same policy** and must be
> changed together.

---

## Monitoring hooks

`ErrorBoundary` accepts an `onError(error, info)` prop — the seam a reporter
wires into. It is a prop rather than an import so adding monitoring does not
mean editing the boundary.

```tsx
<ErrorBoundary resetKey={pathname} onError={reportToService}>
```

> **REQUIRES REVIEW:** nothing is wired. See
> [`DEPLOYMENT.md`](DEPLOYMENT.md#monitoring).
