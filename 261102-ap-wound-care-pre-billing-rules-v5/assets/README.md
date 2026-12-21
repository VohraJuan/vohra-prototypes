# Final review arrows: assets for production

Admin Portal, Wound Care Pre-Billing Audit Rules, pop-up "Final review" on Create Rule.
Approved by Vishal on 2026-12-21. The working reference is the prototype around this folder: `create.html` (function `flowHTML` and `drawFlowTurns`) and `builder.css` (section "v5").

## What the pop-up shows

Every criteria selected in the rule is a box. The boxes are joined by arrows that mean "and": a visit is held only if it matches **all** of them. Rows hold **4 boxes** and the flow **snakes**:

- Row 1 reads left to right, row 2 right to left, row 3 left to right again, and so on.
- At the end of a row a connector leaves the **outer side** of the last box, goes down and enters the **outer side** of the first box of the next row, with an arrowhead.
- After rows 1, 3, 5... the connector is on the **right**. After rows 2, 4... it is on the **left** (the same pieces, mirrored).
- Reading order for screen readers stays 1 to n. The row direction is only visual (see "Right-to-left rows" below). The arrows are decoration: `aria-hidden="true"`.
- A last row with fewer than 4 boxes keeps the same direction. Its boxes start from the side where the previous connector arrived.

## The four files

| File | Size | Use |
|---|---|---|
| `arrow-right.svg` | 36 x 26 | Small arrow between two boxes in a row. Points right. Mirror it for right-to-left rows. The fade is built in, so use it as an image or a background. |
| `connector-top.svg` | 50 x 16 | Piece 1 of the row-to-row connector: leaves the box, turns down. |
| `connector-middle.svg` | 50 x 10 (stretches) | Piece 2: the vertical bar. It stretches to fit the distance between the rows. |
| `connector-bottom.svg` | 50 x 29 | Piece 3: turns toward the box, straight shaft, arrowhead. |

The three connector files are shapes for a **CSS mask** (only their outline matters). On their own they are a flat `#80b6dd`. The fade is not in the files: it comes from one gradient on the element they mask, so the fade runs smoothly across the whole connector at any height.

Colors (design system variables from the Admin Portal CSS): the fade goes from `--blue-ligh-11` (`#e3f4ff`) at the top to `--blue-ligh-06` (`#80b6dd`) at the arrow. `arrow-right.svg` has the same two colors built in as hex, because an SVG file used as an image can't read CSS variables. If the palette ever changes, change the two stops in that file.

## Small arrow

```css
.flow-arrow::before {
  content: '';
  display: block;
  width: 36px;
  height: 26px;
  background: url(assets/arrow-right.svg) no-repeat center / 36px 26px;
}
.flow-row--rev .flow-arrow::before { transform: scaleX(-1); }   /* right-to-left rows */
```

In the prototype the grid is `1fr 44px 1fr 44px 1fr 44px 1fr` (four boxes, a 44px column for each arrow), arrow centered in its column.

## Row-to-row connector

One empty element per connector, **50px wide**, positioned over the gap between the two rows. Put the three SVGs in one `mask-image` and the gradient in `background`:

```css
.flow-turn {
  position: absolute;
  width: 50px;
  /* height and position: see "Placement" below */
  background: linear-gradient(to bottom, var(--blue-ligh-11), var(--blue-ligh-06) calc(100% - 13px), var(--blue-ligh-06));
  mask-image: url(assets/connector-top.svg), url(assets/connector-middle.svg), url(assets/connector-bottom.svg);
  mask-repeat: no-repeat;
  mask-position: 0 0, 0 15px, 0 100%;
  mask-size: 50px 16px, 50px calc(100% - 43px), 50px 29px;
  -webkit-mask-image: url(assets/connector-top.svg), url(assets/connector-middle.svg), url(assets/connector-bottom.svg);
  -webkit-mask-repeat: no-repeat;
  -webkit-mask-position: 0 0, 0 15px, 0 100%;
  -webkit-mask-size: 50px 16px, 50px calc(100% - 43px), 50px 29px;
}
.flow-turn--left { transform: scaleX(-1); }   /* connector on the left side, after rows 2, 4... */
```

Why those numbers: the top piece is 16px tall and the bottom piece 29px. The middle piece starts at 15px and ends 28px before the bottom (so its height is `100% - 43px`). It overlaps each neighbor by 1px so no hairline shows between the pieces. The gradient reaches its end color 13px above the bottom edge, which is the centre line of the shaft (the arrow tip is 16px below the top of the bottom piece, 13px above its bottom edge). From there on everything is the end color, so the shaft and the head match.

**Mask files must come from the same origin as the page** (browsers refuse cross-origin masks). Keep the SVGs on the same site as the CSS. From `file://` (a page opened straight from disk) they do not load in Chrome or Edge, so test through a server. For that reason the prototype itself (`builder.css`, class `.flow-turn`) has the same three shapes inlined as `data:` URIs; they are identical to these files. In production use the files.

### Placement

Anchors, measured in the prototype from the real box positions:

- **Width:** 50px. On the right side the element starts at the outer (right) edge of the last box of the row and runs outward. On the left side it ends at the outer (left) edge of that box, and `.flow-turn--left` mirrors it.
- **Top of the element:** the vertical middle of the last box of the row, minus 5.7px. The horizontal stroke of the top piece then sits exactly on that middle line.
- **Bottom of the element:** the vertical middle of the first box of the next row, plus 13px. The arrow tip then touches that box, at its middle.
- So `height = (middle of next row's first box + 13) - (middle of last box - 5.7)`.
- The boxes of a connecting row need room beside them for the connector: the prototype pads the flow by 56px on each side when it has two or more rows (`.rv-flow--snake`), and leaves 34px between rows.

The prototype computes these numbers in JavaScript after the pop-up opens (`drawFlowTurns`) and again on resize, because box heights depend on how many values each criteria has. In production you can do the same, or lay it out with CSS if you know each row's box height.

## Right-to-left rows

The prototype puts `direction: rtl` on the even rows, with `direction: ltr` reset on their children, and mirrors the small arrows. That reverses the visual order without changing the HTML order, so keyboard and screen reader order stays 1 to n. Row 3 goes back to left to right.

## Measurements

| Part | Value |
|---|---|
| Shaft thickness (arrows and connector) | 11.4px |
| Arrowhead, small arrow | 26px tall, 17.3px long |
| Arrowhead, connector | 26px tall, 19px long |
| Corner radius, connector | 10px |
| Straight shaft before the head, connector | 15px |
| Gap between rows | 34px |
| Boxes per row | 4 |

## Not decided / not covered

- Checked with 4, 6, 8 and 10 criteria (10 shows the left-side connector into a third row). More than 12 criteria (a 4th row) follows the same pattern but was not looked at.
- Narrow windows (below about 1180px wide) were not designed: the pop-up is a fixed wide pop-up.
- Hover, focus and print styles do not apply: the arrows are decoration only.
