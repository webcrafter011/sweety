# Design guide for a Kenpath-inspired website

Derived from the public [Kenpath homepage](https://www.kenpath.io/en) on 16 December 2026. The measurements below come from the rendered page and its styles at 390 × 844, 820 × 844 and 1440 × 900 CSS pixels. This is an independent reconstruction. The CSS examples use local names, and the suggested adaptations are identified separately.

## Visual direction

Make a short promise in large, regular-weight navy type over a soft field of blue and aqua. Leave the hero open around the words. The first illustration comes further down, where it explains the service. Use the first screen to establish the message, the second to show who trusts the team, and the rest to explain how the work gets done and what changed for clients.

Three details carry the style across pages.

- **Contrast in type.** Pair large, quiet headings with small, widely spaced uppercase labels. Pick one phrase in a section title to set in blue italics.
- **Color in the background.** Let soft pools of color cross section boundaries. Keep the edges of text, icons and diagrams sharp. Reserve the darkest full-width band for the closing invitation.
- **A different layout for each kind of evidence.** Group logos in staggered clusters, connect steps with a wave, align results as rows and show one testimonial at a time. Most text sits directly on the page.

## Color

Use the light theme by default. In dark mode, remap the roles together. The scale below follows the site's CSS variables. All values are sRGB hex.

| Role | Light | Dark | Where it appears |
| --- | --- | --- | --- |
| Canvas | `#FFFFFF` | `#0B1A2E` | Page, open space |
| Strong ink | `#1A3A5C` | `#E0ECF5` | Headlines, primary copy |
| Body ink | `#2A4A64` | `#A0C4E0` | Descriptions, footer links |
| Muted ink | `#3A6A8A` | `#7DAFD4` | Eyebrows, bylines, metadata |
| Blue 50 | `#EEF5FB` | `#0F2640` | Soft fill, dark panels |
| Blue 100 | `#D8E8F5` | `#152D4A` | Oversized quotation mark, pale details |
| Blue 200 | `#B0CDE6` | `#1A3A5C` | Rules, fine grids |
| Blue 300 | `#7DAFD4` | `#2A4A6E` | Timeline nodes, small separators |
| Blue 400 | `#4A91C2` | `#3A6A8A` | Light accents and small numerals |
| Blue 500 | `#2A6BB5` | `#4A91C2` | Primary action, links, metrics, italic emphasis |
| Blue 600 | `#225A9A` | `#5DA8D6` | Primary action hover |
| Blue 700 | `#1A4A7F` | `#7DBFE6` | Uppercase category labels |
| Blue 800 | `#1A3A5C` | `#B0D4F0` | Navigation text |
| Blue 900 | `#0F2640` | `#E0ECF5` | Deepest blue in light mode |

Keep the other hues local to their illustrations. The four partner groups use blue `#2A6BB5`, teal `#1EAAB9`, periwinkle `#6E6EDC` and green `#10A06E`. The three service layers use mint `#0DB896`, cobalt `#2563EB` and violet `#8B5CF6`. Match each layer to its corresponding icon and label.

## Typography

**For a close visual match**, start with `ui-sans-serif, system-ui, sans-serif`. The inspected browser used this stack for headings, navigation, copy and figures. The stylesheet declares DM Serif Display for serif headings, Inter for body text and Space Grotesk for the mono role. It also registers Poppins. Those custom families were unloaded in the inspected English page. Enabling the serif face will visibly change the heading shapes and line breaks.

Sizes are **font size / line height** in pixels. Columns are minimum widths. Use normal tracking except where specified.

| Element | Base | 768 px | 1024 px | Weight and treatment |
| --- | --- | --- | --- | --- |
| Hero phrase | 48 / 48 | 72 / 72 | 96 / 96 | 400, centered |
| Hero connector | 14 / 20 | 16 / 24 | 16 / 24 | 500, uppercase, 0.25em tracking |
| Section heading | 30 / 36 | 48 / 48 | 48 / 48 | 400, blue italic emphasis |
| Interior page title | 36 / 40 | 60 / 60 | 60 / 60 | 400 |
| Partner group title | 30 / 37.5 | 36 / 45 | 36 / 45 | 400 |
| Audience label | 14 / 20 | 16 / 24 | 16 / 24 | 600, uppercase, 0.18em tracking |
| Section introduction | 16 / 24 | 18 / 28 | 18 / 28 | 400, body ink |
| Standard copy | 16 / 24 | 16 / 24 | 16 / 24 | 400 |
| Navigation and actions | 14 / 20 | 14 / 20 | 14 / 20 | 500 links, 600 buttons |
| Impact figure | 48 / 48 | 60 / 60 | 72 / 72 | 700, tabular numerals |
| Testimonial | 16 / 26 | 18 / 29.25 | 18 / 29.25 | 400, left aligned |

## Layout and spacing

Use full-width backgrounds with centered content. The outer content limit is 1280 px. Inside it, use 1152 px for diagrams and timelines, 1024 px for the hero and audience row, 896 px for quotes, 768 px for results and 512–576 px for short introductions.

| Viewport | Main side padding | Layout changes |
| --- | --- | --- |
| Below 640 px | 24 px | Stacked actions, one audience item per row, two logos per row, compact navigation |
| From 640 px | 24 px | Inline actions, two audience columns, wrapping 128 × 72 px logo tiles |
| From 768 px | 48 px | Hero grows to 80vh, partner grid splits, diagrams and text sit side by side, timeline runs horizontally |
| From 1024 px | 80 px | Full navigation, four audience columns, largest headline and result figures |

The hero keeps 24 px side padding at every width. Navigation uses 24 px until 1024 px, then 48 px. Allow 80 px above and below most sections. Use 8–16 px inside a group, 24–40 px between related items and 56–64 px before a major change of content. Set body margins to zero and use border-box sizing.

## Homepage composition

### 1. Announcement and navigation

Keep a 28 px blue announcement strip fixed at the top, with small white text, dot separators and a stronger action ending in a northeast arrow. Shorten the message as space decreases. Directly below it, place a fixed 72 px navigation row with the wordmark on the left, links on the right, then theme and language icons. The wordmark is 28 px high on compact layouts and 40 px on desktop.

Use white at 60% opacity over the hero with a 12 px backdrop blur. After scrolling, raise the opacity to 85%, add a 1 px blue border at 10% opacity and a faint blue shadow. Active links have a blue fill at 10% opacity, 8 px corners and 8 × 16 px padding. Use small chevrons for submenus. Below 1024 px, a menu icon opens a full-width translucent panel with 48 px rows and becomes a close icon.

### 2. Hero

Center a four-part statement vertically and horizontally. Use a short uppercase opening, a large phrase naming the offering, a small uppercase connector and a large phrase naming the outcome. Leave 16 px after the opener, 16 px before the connector and 8 px after it. Allow the final phrase to wrap naturally. For the new site, group both phrases into one semantic H1.

Place the actions 40 px below the statement with a 16 px gap. Set the hero to a minimum of 70vh on phones and 80vh from 768 px. At 1440 × 900 the hero starts below the announcement at y = 28 and ends at y = 748. At 390 × 844 it ends near y = 619. The first trust heading should already be visible near the fold.

**Original copy example** for a different business, in reading order

| Part | Example |
| --- | --- |
| Opening | WE DESIGN |
| Offering | Digital services |
| Connector | FOR THE PEOPLE WHO |
| Outcome | Keep cities moving |
| Actions | See our work → &nbsp; &nbsp; Meet the team |

### 3. Audiences and partners

Start with a centered heading. After 40 px, lay out four unboxed summaries with a blue outline icon, uppercase label and one short sentence each. Leave 64 px before the logo groups. On desktop use a 12-column grid, split 5 + 7 on the first row and 8 + 4 on the second. Offset the right groups down by 80 px and 56 px respectively. On phones stack the groups with 56 px between them.

Introduce each group with a 12 px colored dot, a title, an indented caption and a short 56 × 3 px fading rule. Place real partner marks on white tiles with 12 px corners, 16 px padding, a fine tinted border and a diffuse shadow. Use `object-fit: contain`. Keep tiles 72 px tall. Faint concentric circles and soft colored halos can sit behind each cluster.

### 4. Capabilities

Use a pale 10 px square grid beneath the section. Divide the centered heading from the body with two mirrored 2 px rules fading out toward the edges. Place a 14 px blue dot between them with 20 px clearance on either side. Give this divider 32 px vertical padding. Repeat it before process and results.

On desktop use a 5:6 column ratio and a 40 px gap. The left illustration shows three translucent 280 × 180 px plates, each with 24 px corners, separated by 130 px in depth. Use 1500 px perspective, rotate 58° around X and −38° in the plane. Add a few small circular line icons around the stack. On phones, place the illustration first and scale it to 80% in a 420 px stage. The wide stage is 520 px tall.

On the right, use three rows with fine top rules. Pair a 40 px tinted icon tile with a two-digit index, a 20 px semibold title and a small uppercase qualifier. Follow with a brief explanation. Match the order and color to the diagram. Keep the explanation readable without interacting with the illustration.

### 5. Process and outcomes

Show six process steps on one gentle SVG wave. Alternate labels above and below its crests and troughs. Use a pale `#C5D9EC` track, a `#5A9AD0` progress stroke, white node centers and large blue step numbers. Below 768 px switch to a vertical 1 px line with 56 px node areas, 24 px rings and 28 px between rows.

Give results their own section with a soft central glow. Stack one result per row, 32–40 px apart. On wide screens reserve 11ch for the bold figure, add a fading 2 × 64 px vertical separator, then an 18–20 px plain-language label. On phones center each figure above its label and hide the separator. Use verified figures with a clear unit and outcome.

### 6. Testimonial

Present one quote in a translucent panel, 896 px maximum width, with 24 px corners, a light border, blur and a soft shadow. Use 32 px horizontal padding on phones and 56 px on desktop. Put a pale decorative opening quote behind the first line. Separate the attribution with a short centered rule, then show a 56 px circular portrait, name, role and optional company mark.

Place circular 40 px previous and next controls at the sides. Below the panel, use grayscale portrait thumbnails at 50% opacity and a larger full-color selection with a blue ring. Reserve space while the quote appears so the controls stay still.

### 7. Closing invitation and footer

Use a full-width diagonal gradient from `#0F2640` through `#1A3A5C` to `#1A4A7F`, with soft blue glows at opposite corners. Pair a white heading and one supporting line with a white pill action in navy text. Give the band 80 px vertical padding, increasing to 96 px from 768 px. Stack and center on phones.

Return to the page canvas for the footer. Use three columns for identity, navigation and contact details, with 48 px gaps and 64 px vertical padding. Put social links and copyright below a faint rule. Stack these groups on phones.

## Reusable controls and surfaces

| Element | Resting appearance | Interaction |
| --- | --- | --- |
| Primary action | Blue 500, white label, full pill radius, 12 px vertical and 32 px horizontal padding, 16 px arrow with 8 px gap | Move up 2 px, switch to Blue 600 and add a blue shadow. Arrow moves forward 4 px. Return to baseline on press. |
| Secondary action | Transparent pill, Blue 500 label and 1 px outline at 20% opacity, same padding | Move up 2 px and fill with Blue 50 |
| Closing action | White pill, 16 px semibold navy label, 16 × 40 px padding | Deepen shadow |
| Logo tile | White at 90%, tinted edge and shadow | Lift 4 px and strengthen the tint |
| Large panel | White at 85%, 24 px corners, 1 px Blue 500 border at 10%, 24 px backdrop blur | Add a subtle shadow for clickable panels |
| Icon | Rounded line ends, 2 px strokes, 16–24 px size, inherited color | Tint the surrounding control on hover and focus |

## Interior pages

Retain the fixed header and footer. Replace the tall homepage hero with a centered title, a blue italic phrase and a short introduction 16 px below. Start the section with 128 px top padding. Repeat the pale radial wash at the bottom.

- [Industries](https://www.kenpath.io/en/industries) uses a 24 px gap between translucent cards. Change from one column to two at 640 px and three at 1024 px. Card titles are 18 px bold.
- [Project index](https://www.kenpath.io/en/projects) uses wide horizontal panels 280 px tall from 768 px. Stack content vertically on smaller screens. Titles step from 20 to 24 to 30 px bold.
- [Contact](https://www.kenpath.io/en/contact) uses a 3:2 split from 1024 px with a 32 px gap, 24–32 px panel padding and rounded choice buttons. The primary panel stands alone on smaller screens.

## Background and motion recipes

The hero combines pale radial gradients with a moving, blurred canvas. The canvas is enlarged to 108%, blurred by 14 px, saturated to 115% and faded toward the sides and bottom. It extends into the trust section. Below 640 px its opacity drops to 60%. Subsequent sections alternate a soft glow on the left, right and center.

**Suggested static implementation.** These CSS layers approximate the moving color field without requiring a canvas. Place content above the decorative layer. Apply the grid to the capabilities section only.

```css
:root {
  --canvas: #fff;
  --ink: #1a3a5c;
  --copy: #2a4a64;
  --muted: #3a6a8a;
  --accent: #2a6bb5;
  --accent-hover: #225a9a;
  --mist: rgb(228 238 248 / 70%);
  --sky: rgb(74 145 194 / 38%);
  --aqua: rgb(45 190 200 / 26%);
  --grid-line: rgb(176 205 230 / 8%);
  --grid-fill: rgb(238 245 251 / 25%);
}

[data-theme="dark"] {
  --canvas: #0b1a2e;
  --ink: #e0ecf5;
  --copy: #a0c4e0;
  --muted: #7dafd4;
  --accent: #4a91c2;
  --accent-hover: #5da8d6;
  --mist: rgb(15 38 64 / 70%);
  --sky: rgb(74 145 194 / 18%);
  --aqua: rgb(45 190 200 / 10%);
  --grid-line: rgb(176 205 230 / 4%);
  --grid-fill: rgb(15 38 64 / 20%);
}

.hero {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  min-height: 70vh;
  padding: 48px 24px 64px;
  color: var(--ink);
  text-align: center;
  background:
    radial-gradient(80% 35% at 50% 0%, var(--mist), transparent),
    radial-gradient(46% 65% at 31% 49%, var(--sky), transparent),
    radial-gradient(36% 56% at 77% 33%, var(--aqua), transparent),
    radial-gradient(54% 45% at 58% 72%, var(--sky), transparent),
    var(--canvas);
}

@media (min-width: 768px) {
  .hero { min-height: 80vh; padding-top: 64px; }
}

.capabilities {
  background-color: var(--grid-fill);
  background-image:
    linear-gradient(90deg, var(--grid-line) 1px, transparent 1px),
    linear-gradient(var(--grid-line) 1px, transparent 1px);
  background-size: 10px 10px;
}
```

For animated versions, use the following timings from the homepage.

| Effect | Timing and behavior |
| --- | --- |
| Hero entrance | Rise from 0.5em below and 12% opacity over 700 ms with `cubic-bezier(.25,.1,.25,1)`. Start the opening at 0 ms, the first phrase at 120 ms, connector at 420 ms, final phrase at 540 ms and actions at 820 ms. Stagger words by 70 ms. |
| Color field | Fade in over 1.4 s after 500 ms. Let the glow expand 8% and return over 9 s, ease-in-out. |
| Final phrase | Sweep a 110° lighter blue text highlight across the words every 7 s after 1.8 s. |
| Logo movement | Float up to 7 px over a 7 s loop, offset neighboring tiles by 1.1 s. |
| Controls | Use 300 ms for button lift and header changes, 500 ms for diagram layers. |

## Adaptation and review checklist

These are recommendations for our implementation.

- Use our own wordmark, service descriptions, diagrams, partner marks, approved testimonials and measured outcomes. Omit any section without credible material.
- Verify the hero at 390, 820 and 1440 px. Allow headings to wrap, especially on tablets. Keep the fixed header clear of anchored content and check for horizontal scrolling.
- Check contrast over the brightest and darkest parts of the background. White on the reference dark-theme accent measures 3.43:1. Using `#0B1A2E` text on `#4A91C2` gives 5.09:1. Give the outlined action an opaque surface and stronger ink when the gradient reduces legibility.
- Make menus, theme controls, diagrams and testimonial navigation keyboard accessible. Use visible focus rings, descriptive button names and at least 44 px touch areas around small icons.
- For reduced motion, show the complete headline, timeline and quote immediately. Stop shimmer, floating, automatic movement and canvas updates. Keep decorative graphics out of the accessibility tree.
