# Design system

The visual language of the Quantum AI platform: what the values are, and why
they are those values.

**The formula the whole system serves:**

```
WHITE      the canvas
BLACK      typographic authority
VIVID      category energy
CHROMATIC  the signature, reserved for actions
3D         the world
MOTION     life
SPACING    premium
```

Every rule below exists to reinforce one of those.

---

## 1. Typography

### The families

| Token         | Family     | Role                                                                |
| ------------- | ---------- | ------------------------------------------------------------------- |
| `--display`   | Geist      | Headings, card titles, buttons                                      |
| `--ui`        | Geist      | Body, ledes, labels, navigation, forms                              |
| `--machine`   | Geist Mono | Eyebrows, indexes, readouts, technical metadata                     |
| `--editorial` | Newsreader | **Article reading column only**, plus the hero's italic accent word |

**Two of the three are the same superfamily**, and that is the point. Geist and
Geist Mono share proportions, terminals and rhythm, which is what makes a 112 px
headline and an 11 px metadata label read as one voice. The previous pairing —
Archivo with IBM Plex Mono — was two unrelated designs sharing a page.

**Newsreader is opted into, not inherited.** It was the body default, which made
every lede, card body and list item on the site a _reading_ typeface doing an
_interface_ job at an interface size. That single inversion was the largest
cause of the site reading grey and quiet.

It survives for one job: the article column at `/insights/:slug`. A serif
reading measure is the reason that page does not look like a product page, and
that is a strong enough reason to load a third family.

### The scale

Fluid, `clamp()`, and every step is a real jump.

| Token                      | Range       | Use                           |
| -------------------------- | ----------- | ----------------------------- |
| `--t-display` / `--t-mega` | 56 → 160 px | Homepage hero                 |
| `--t-xxl`                  | 46 → 112 px | Page hero H1                  |
| `--t-xl`                   | 38 → 88 px  | Section headings              |
| `--t-lg`                   | 30 → 56 px  | Sub-section headings          |
| `--t-md`                   | 22 → 34 px  | Large card titles             |
| `--t-lede`                 | 19 → 26 px  | **Ledes.** Its own step       |
| `--t-body`                 | 17 → 19 px  | Body                          |
| `--t-sm`                   | 15 → 17 px  | Card body, list items         |
| `--t-meta`                 | 12 px       | Eyebrows, indexes             |
| `--t-micro`                | 11 px       | Smallest technical annotation |

Ratios are **wide at the top and tight at the bottom**. Display → xxl → xl
should feel like three different kinds of statement, not three sizes of the
same one. At the small end the reader is distinguishing body from caption rather
than importance, so the steps close up.

The previous scale topped out at 64 px for a section heading — which on a
1440 px canvas reads as a subheading. The page had no voice above
conversational.

### The lede is its own step

It used to borrow body size in muted grey directly under a 136 px headline.
That is not a hierarchy; it is a headline and then a caption. The lede is now
26 px, near-black at an 88 % mix, capped at 46 characters so it forms a block
rather than a paragraph.

### Tracking

Optical, not uniform, and named so the values are not re-guessed per rule.

| Token          | Value    | Applies to            |
| -------------- | -------- | --------------------- |
| `--tr-display` | −0.042em | Display and xxl       |
| `--tr-head`    | −0.032em | Headings              |
| `--tr-title`   | −0.022em | Card titles           |
| `--tr-body`    | −0.006em | Body                  |
| `--tr-label`   | +0.14em  | Uppercase mono labels |

Large type needs negative tracking to stop counters opening up. Small mono needs
positive tracking to stop glyphs colliding.

### Measure, and why headings have one

| Class                               | Measure     |
| ----------------------------------- | ----------- |
| `.t-display` / `.t-mega` / `.t-xxl` | 20ch        |
| `.t-xl`                             | 22ch        |
| `.t-lg`                             | 26ch        |
| `.lede`                             | 46ch        |
| `.prose`                            | `--measure` |
| `.reading__body`                    | 40rem       |

At 112 px on a 1216 px column a heading gets roughly eleven characters per line,
so a full sentence runs to four lines and `text-wrap: balance` has nothing left
to balance. Capping the measure gives the browser a sensible line count to
distribute across, which is what turns a heading from text-that-wraps into a
composition.

**20ch, not 17.** At 17 a heading containing a twelve-character word — of which
this site has many: _intelligence_, _infrastructure_, _architecture_ — could not
fit that word beside anything else. Balance was handed an impossible measure and
produced a stack of orphans.

All measures are removed below 720 px, where a ch cap designed for a 1216 px
column has no purpose.

### Colour of type

```
BLACK HEADLINE  #0a0e16               ← --color-text, never muted
DARK LEDE       88% text / 12% muted
BODY            62% text / 38% muted
CARD BODY       55% text / 45% muted
METADATA        --color-text-subtle
VIVID           --color-primary       ← the accent, per subtree
```

**Nothing in the cascade may mute a heading.** A grey headline is a headline
that has given up its position.

On dark surfaces the same ladder inverts, and card body copy is lifted to a
74 % mix — the dark palette's `--color-text-muted` against near-black is exactly
the low-contrast pairing to avoid.

---

## 2. Colour

### The neutrals

| Token             | Light     | Role             |
| ----------------- | --------- | ---------------- |
| `--n-white`       | `#ffffff` | Card surfaces    |
| `--n-paper`       | `#f6f8fb` | Page background  |
| `--n-mist`        | `#edf1f7` | Tinted bands     |
| `--n-line`        | `#dde4ee` | Hairlines        |
| `--n-line-strong` | `#c6d0e0` | Emphasised rules |
| `--n-ink`         | `#0a0e16` | Headings         |
| `--n-ink-2`       | `#3d4759` | Body             |
| `--n-ink-3`       | `#667389` | Metadata         |

### Category colour

Five service groups, five hues. Applied by `data-accent` on any subtree, which
re-points `--color-primary` and every control, edge, shadow and label beneath
it.

| Group          | Light            | Meaning         |
| -------------- | ---------------- | --------------- |
| `intelligence` | blue `#1f5bff`   | AI and strategy |
| `software`     | violet `#7a3bff` | Engineering     |
| `experience`   | orange `#ff6a15` | Design          |
| `growth`       | green `#06be72`  | Demand          |
| `continuous`   | cyan `#00bedc`   | Operation       |

Category colour is **information**, not decoration. It tells a visitor which
part of the business they are inside.

### The chromatic spectrum

Eight stops, tuned toward oil-film iridescence:

```
#3b6bff  #00c8f0  #21d6a8  #a8e05f  #ffd166  #ff7a5c  #ff4d97  #8b5cf6
```

**Pure red and pure yellow are deliberately absent.** They are what make a
spectrum read as cheap.

`--chroma-angle` is a **registered custom property** (`@property`), which is the
only way to animate a conic gradient — animating a bare gradient string is
impossible; animating a registered `<angle>` is interpolated by the compositor.

`--chroma-cycle` is **14 seconds**. Fast iridescence reads as a gaming
peripheral.

### Where chromatic is allowed

**Reserved for actions.** Specifically:

- Every primary CTA (`.btn--chromatic`)
- Three headline words across the entire site (`.chroma-text`)
- The reading progress bar and the pull-quote rule
- The ambient light in the footer and closing block
- The pulse travelling the workflow rail — the flow _is_ a signal path

Everything else takes its **category** colour. That restraint is what keeps
chromatic meaning "act on this" rather than becoming wallpaper.

### The tinted layer

`colour.css` stops the neutrals from being neutral. Tinted bands take 3.5 % of
the section accent, rules start in the accent and dissolve, cards carry a 2.4 %
warm gradient so elevation is temperature as well as shadow. Selection,
scrollbars and focus rings all take the accent.

**Nothing exceeds ~6 % mix into a neutral.** Past that the surface stops reading
as white, and white is the canvas.

---

## 3. Space

An eight-point scale on a `rem` base:

| Token   | Value   |     | Token    | Value  |
| ------- | ------- | --- | -------- | ------ |
| `--s-1` | 0.25rem |     | `--s-6`  | 1.5rem |
| `--s-2` | 0.5rem  |     | `--s-7`  | 2rem   |
| `--s-3` | 0.75rem |     | `--s-8`  | 2.5rem |
| `--s-4` | 1rem    |     | `--s-9`  | 3.5rem |
| `--s-5` | 1.25rem |     | `--s-10` | 5rem   |

### Section rhythm

```css
.band {
  padding-block: clamp(4.5rem, 8vw, 9rem);
}
.band--tight {
  padding-block: clamp(2rem, 3.5vw, 3.5rem);
}
```

Increased in the QA pass. The previous padding was tuned against 64 px
headings; at 88–112 px the same value reads as crowding. **A large heading needs
proportionally more space above it, not the same amount.**

Any grid following a section head gets `margin-top: var(--s-9)`.

### The `--u` composition lock

The homepage hero alone is authored in a proportional unit:

```css
--u-canvas: 1200;
--u: calc(clamp(20rem, 100vw - 2 * var(--gutter), 76rem) / var(--u-canvas));
```

Every hero value is `calc(N * var(--u))`, so the composition scales as one
picture rather than as independently-clamped parts. Below 960 px the canvas
re-bases to 1000 so the whole composition zooms in together instead of scaling
toward nothing.

**Every text size in the hero carries a `max(<rem floor>, …)`.** Without it a
25-unit lede lands at 10 px on a 575 px screen.

---

## 4. Grid and breakpoints

```css
--shell: 76rem; /* max content width */
--gutter: clamp(1.25rem, 4vw, 3rem);
--measure: 68ch;
```

| Breakpoint | Change                                               |
| ---------- | ---------------------------------------------------- |
| 1180 px    | Mega menu 5 → 3 columns                              |
| 1040 px    | Article contents sidebar appears                     |
| 1000 px    | Enquiry form loses its companion column              |
| 960 px     | `--u-canvas` re-bases to 1000                        |
| 940 px     | Stack map, stage bands collapse                      |
| 900 px     | Page hero art moves below the copy                   |
| 820 px     | Workflow rail rotates to vertical                    |
| 720 px     | Mobile: heading measures removed, full-width buttons |

The workflow rail **rotates** rather than stacking, because a workflow is a path
and a column of unconnected boxes loses that.

---

## 5. Radii

Three steps, each with a job:

| Token      | Value | Use                                      |
| ---------- | ----- | ---------------------------------------- |
| `--r-xs`   | 6px   | Inline marks, focus outlines             |
| `--r-sm`   | 10px  | Chips, tags, small controls              |
| `--r-md`   | 16px  | Inputs, selection controls, inset panels |
| `--r-lg`   | 24px  | **Content cards — the default**          |
| `--r-xl`   | 34px  | Containers holding other cards           |
| `--r-2xl`  | 46px  | The closing panel                        |
| `--r-pill` | 999px | Buttons                                  |

The QA pass found six radii in play across card types sitting next to each other
on the same screen. `refine.css` now assigns them by role. What was removed is
the habit of picking one per component.

---

## 6. Shadows and elevation

**Two layers, always.** A tight contact shadow anchoring the element, and a wide
soft one giving it height.

| Token               | Use                                     |
| ------------------- | --------------------------------------- |
| `--shadow-1`        | Resting cards                           |
| `--shadow-2`        | Panels, elevated surfaces               |
| `--shadow-3`        | Hover                                   |
| `--shadow-4`        | Modals, the closing panel               |
| `--shadow-primary`  | Coloured lift for vivid controls        |
| `--shadow-tint-2/3` | Accent-hued elevation for tilting cards |

**Only the wide layer is tinted.** A tinted contact shadow looks like a printing
error. A blue card casting a grey shadow reads as a sticker; the same card
casting a faintly blue one reads as an object in a room with coloured light.

---

## 7. Buttons

One system. Five variants in `components/system/Button.tsx`.

| Variant     | Class                       | Use                             |
| ----------- | --------------------------- | ------------------------------- |
| `chromatic` | `btn chroma btn--chromatic` | **Primary CTA.** One per screen |
| `secondary` | `btn`                       | Alternative action              |
| `quiet`     | `btn btn--quiet`            | Tertiary                        |
| `ghost`     | `btn btn--quiet btn--ghost` | Inline                          |

```css
font-family: var(--ui);
font-size: clamp(0.875rem, 0.84rem + 0.16vw, 0.9375rem);
font-weight: 550;
letter-spacing: 0.06em;
text-transform: uppercase;
padding: 1.25rem 2.125rem;
border-radius: var(--r-pill);
```

**Moved off the mono face in the QA pass.** Mono uppercase is the right register
for a _label_ — a readout key, a section eyebrow — and the wrong one for the
single thing on a screen a visitor is meant to press. Tracking dropped from
0.12em to 0.06em accordingly: wide tracking is what makes small type legible,
and this type is no longer small.

Full-width on mobile. A CTA that shrinks on the device most people use it on is
the wrong trade.

### The chromatic ring

```css
border: 2px solid transparent;
background:
  linear-gradient(180deg, rgba(255, 255, 255, 0.92), transparent 76%)
    padding-box,
  linear-gradient(var(--color-surface), var(--color-surface)) padding-box,
  var(--chroma-ring) border-box;
animation: chroma-spin var(--chroma-cycle) linear infinite;
```

Three layers: a gloss, an opaque surface clipped to `padding-box`, and the
spectrum clipped to `border-box`. Only the border area shows gradient — which is
exactly a spectrum edge.

> **Do not reach for `isolation: isolate` and a negative-z pseudo-element.**
> Within a stacking context the element's own background paints first and the
> ring covers the surface. This was built twice; the second version is the one
> that works.
>
> **Dark mode must restate all three layers.** Setting `background-image` or
> `background-color` as longhands replaces the layer list a shorthand
> established, silently taking the ring with it.

---

## 8. Cards

Shared anatomy: surface, hairline border, two-part shadow, `--r-lg`, generous
padding, and a hover that lifts.

| Class         | Use                           |
| ------------- | ----------------------------- |
| `.mesh__cell` | The workhorse grid card       |
| `.panel`      | Aside panels                  |
| `.acard`      | Agent cards with a hover peek |
| `.apat`       | Anti-pattern cards            |
| `.cmp__col`   | Comparison columns            |
| `.belief`     | Long-form belief cards        |
| `.phase`      | Engagement phases             |
| `.stagecard`  | Process stage cards           |

### `.accent-edge` — corrected

A 2 px category-coloured bar across the top, `scaleX(0)` at rest, drawing to
full width on hover.

It used to rest at `scaleX(0.3)`, putting a coloured stub on the top-left corner
of every card on the site permanently. Because _every_ card had one it marked
nothing — thirty pixels of colour repeated forty times per page.

Category colour at rest is now carried by the accent-coloured index number,
which is information rather than ornament.

### When a card should not exist

Seven homepage cards each containing a number and one word were replaced by a
hairline-divided strip with a line of real content per item. **Seven boxes with
two words in them is a list that has been given borders, shadows and hover
states it does not need** — and at 1216 px the grid broke five-and-two, leaving
a hole where the eye expects structure.

---

## 9. Motion

| Token           | Value                       | Use                         |
| --------------- | --------------------------- | --------------------------- |
| `--d-fast`      | 140ms                       | Hover colour, small state   |
| `--d-base`      | 240ms                       | Standard transitions        |
| `--d-slow`      | 420ms                       | Reveals, height changes     |
| `--d-reveal`    | 700ms                       | Scroll-triggered entry      |
| `--ease-out`    | `cubic-bezier(.22,1,.36,1)` | Default                     |
| `--ease-spring` | overshoot                   | Selection, tactile feedback |
| `--ease-in-out` | symmetric                   | Ambient loops               |

### Reveal variants

`data-reveal="rise | mask | wipe | settle | draw"`, driven by one
`IntersectionObserver`.

> **Every variant animates a child or a cover, never the observed element.**
> `IntersectionObserver` accounts for `clip-path`: an element that clips itself
> to zero can never report as intersecting, and its reveal never fires.

Fade is never used alone. Every entry combines opacity with translation, a mask,
or a clip on an inner element.

### Reduced motion

`prefers-reduced-motion: reduce` disables **everything**: reveals, tilt, scene
rotation, parallax, the chromatic spin, the aurora drift, the reading bar sweep,
magnetic drift.

`pointer: coarse` disables every pointer-driven effect. Both resting states are
complete designs, not degraded ones.

---

## 10. Depth

### Tilt

`[data-tilt]` surfaces lean toward the pointer and catch a specular highlight
under it.

```css
--tilt-max: 4.5deg;
--tilt-lift: 10px;
```

**Above about six degrees a card stops reading as a surface catching light and
starts reading as an object being thrown around** — and the text inside becomes
measurably harder to read because the baseline is no longer horizontal.

The highlight is a real moving lobe, which replaced a static hairline: it says
the same thing far more convincingly.

### Aurora

Three heavily blurred lobes at `opacity: 0.26`, drifting on 34/41/47-second
cycles — mutually prime, so the composition never visibly repeats.

**This is where "more colour" goes without touching the white foundation:** the
page stays white, and the white has colour in it. Past ~0.5 it stops being light
in a room and becomes a gradient background.

---

## 11. Forms

- Labels are always visible. No placeholder-as-label.
- Errors appear under the field and clear the moment the visitor starts fixing
  it.
- Focus moves to the first invalid field on submit — without it a keyboard user
  gets an announcement about an error they must then hunt for.
- Selection controls use `--r-md`, not `--r-pill`: a pill is the shape for a
  control you press once, and these are toggles.
- Selected options gain a **mask-composited** chromatic ring, because a selected
  option carries a transform and therefore a stacking context.
- Length ceilings on every text input.

---

## 12. Focus

```css
outline: 2px solid var(--color-primary);
outline-offset: 3px;
box-shadow: 0 0 0 5px color-mix(in srgb, var(--color-primary) 18%, transparent);
```

The accent with a halo underneath, so it stays visible against a card of the
same hue. Keyboard users get the same colour system as everyone else rather than
a browser default.

`[tabindex="-1"]:focus` clears the outline — the route-change focus move targets
`#main`, and a document-sized outline is not a useful affordance.

---

## 13. Rules

1. **White is the canvas.** Never fill a viewport with colour.
2. **Headings are near-black.** Nothing may mute them.
3. **Chromatic means "act on this."** Everything else takes its category colour.
4. **Category colour is information.**
5. **One focal point per section.** If everything is equally important,
   redesign it.
6. **Never fade alone.**
7. **Every effect must survive reduced motion and coarse pointers.**
8. **Nothing decorative that marks nothing.** An accent bar on every card marks
   no card.
9. **3D where the subject is spatial.** A stack has depth; an orbit has an
   inside. Nothing spins because spinning looked good.
10. **If a list has borders and a hover state but two words of content, it is a
    list.**
