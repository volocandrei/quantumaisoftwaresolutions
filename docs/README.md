# Documentation

Everything about the Quantum AI platform that is not in the code.

Start with the [project README](../README.md) for setup and scripts.

---

## By task

**"I am new here."**
→ [`../README.md`](../README.md) then [`ARCHITECTURE.md`](ARCHITECTURE.md)

**"I am changing how something looks."**
→ [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) — read the rules at the end first

**"I am adding a page or a service."**
→ [`ARCHITECTURE.md`](ARCHITECTURE.md#3-content-architecture) then
[`../CONTRIBUTING.md`](../CONTRIBUTING.md)

**"I am adding a dependency or a third party."**
→ [`SECURITY.md`](SECURITY.md#9-supply-chain) and
[`THIRD_PARTY_SERVICES.md`](THIRD_PARTY_SERVICES.md#adding-a-third-party)

**"I am wiring the contact form."**
→ [`CONFIGURATION.md`](CONFIGURATION.md#vite_contact_endpoint) and
[`SECURITY.md`](SECURITY.md#5-forms)

**"I am deploying."**
→ [`DEPLOYMENT.md`](DEPLOYMENT.md) then [`QA_CHECKLIST.md`](QA_CHECKLIST.md)

**"Is this ready to launch?"**
→ [`PRODUCTION_READINESS.md`](PRODUCTION_READINESS.md)

**"What state is the codebase in?"**
→ [`FINAL_AUDIT.md`](FINAL_AUDIT.md)

---

## Index

| Document                                             | Covers                                                                                                            |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| [`ARCHITECTURE.md`](ARCHITECTURE.md)                 | Application shape, routing, content architecture, the 3D hero, motion, styling, error handling, SEO, tooling      |
| [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md)               | Typography, colour, space, grid, radii, shadows, buttons, cards, motion, depth, forms, focus — with the reasoning |
| [`SECURITY.md`](SECURITY.md)                         | Threat model, secrets, CSP with decision records, the iframe weakness, forms, XSS, logging, supply chain, privacy |
| [`CONFIGURATION.md`](CONFIGURATION.md)               | Every environment variable and tuning knob, and what happens when each is wrong                                   |
| [`DEPLOYMENT.md`](DEPLOYMENT.md)                     | Build pipeline, host requirements, headers, caching, rollback, monitoring, CI                                     |
| [`THIRD_PARTY_SERVICES.md`](THIRD_PARTY_SERVICES.md) | Every external dependency, what it sees, how it fails                                                             |
| [`QA_CHECKLIST.md`](QA_CHECKLIST.md)                 | Pre-release checklist, automated items marked                                                                     |
| [`PRODUCTION_READINESS.md`](PRODUCTION_READINESS.md) | Launch gate: DONE / REQUIRES REVIEW / FUTURE                                                                      |
| [`FINAL_AUDIT.md`](FINAL_AUDIT.md)                   | What was inspected, found, fixed and left                                                                         |

Also at the repository root:

| Document                                   | Covers                                                |
| ------------------------------------------ | ----------------------------------------------------- |
| [`../README.md`](../README.md)             | Project overview, setup, scripts, structure           |
| [`../CONTRIBUTING.md`](../CONTRIBUTING.md) | Code style, branching, PRs, design and security rules |
| [`../CHANGELOG.md`](../CHANGELOG.md)       | Meaningful changes                                    |
| [`../.env.example`](../.env.example)       | Environment variables                                 |

---

## Conventions in this documentation

**`REQUIRES REVIEW`** marks something needing a decision, real content, or
infrastructure this repository does not own. It is not a synonym for "todo" —
these are things that cannot be resolved by writing code here.

**No absolute claims.** Nothing says "secure" or "fast" without saying what was
measured and how. Where a property depends on a host, a domain or a legal review
that does not exist yet, the documentation says so.

**Decision records inline.** Where a choice looks wrong at first glance — a
path-scoped CSP relaxation, `'unsafe-inline'` on `style-src`, oxlint instead of
ESLint — the reasoning and the rejected alternatives are recorded next to it.
The code carries the same discipline: the comments explain why, not what.
