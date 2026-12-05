---
name: Super 3T
description: Ultimate Tic Tac Toe told as a split-flap departure board, where every move announces the board your opponent departs to.
colors:
  raven-teal: '#16292b'
  raven-deep: '#0f1f21'
  raven-deepest: '#0a1516'
  raven-lift: '#1d3437'
  ink: '#050b0c'
  seagrass-grey: '#9fb3ab'
  seagrass-dim: '#657874'
  chalk: '#dce6e1'
  apricot-flare: '#ff8a1f'
typography:
  flap:
    fontFamily: 'Barlow Semi Condensed, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(2.25rem, 11vw, 3.75rem)'
    fontWeight: 700
    lineHeight: 1
    fontFeature: 'tnum'
  score:
    fontFamily: 'Barlow Semi Condensed, ui-sans-serif, system-ui, sans-serif'
    fontSize: '2.25rem'
    fontWeight: 700
    lineHeight: 1
    fontFeature: 'tnum'
  title:
    fontFamily: 'Barlow Semi Condensed, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.5rem'
    fontWeight: 600
    lineHeight: 1.15
  body:
    fontFamily: 'Barlow Semi Condensed, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.125rem'
    fontWeight: 500
    lineHeight: 1.4
  label:
    fontFamily: 'Barlow Semi Condensed, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 600
    lineHeight: 1.3
rounded:
  cell: '0.125rem'
  tile: '0.25rem'
  panel: '0.5rem'
  control: '0.75rem'
  pill: '9999px'
spacing:
  cell-gap: '2px'
  stack-tight: '0.5rem'
  stack: '1rem'
  gutter: '1rem'
  stack-loose: '2rem'
  board-gap: 'clamp(0.5rem, 2.5vw, 1rem)'
  panel-pad: 'clamp(0.25rem, 1.5vw, 0.75rem)'
components:
  button-primary:
    backgroundColor: '{colors.apricot-flare}'
    textColor: '{colors.raven-teal}'
    typography: '{typography.body}'
    rounded: '{rounded.control}'
    padding: '0 1rem'
    height: '2.75rem'
  button-secondary:
    backgroundColor: 'transparent'
    textColor: '{colors.seagrass-grey}'
    typography: '{typography.body}'
    rounded: '{rounded.control}'
    padding: '0 1rem'
    height: '2.75rem'
  button-secondary-hover:
    backgroundColor: '{colors.raven-lift}'
  button-quiet:
    backgroundColor: 'transparent'
    textColor: '{colors.seagrass-grey}'
    rounded: '{rounded.control}'
    padding: '0 0.5rem'
    height: '2.75rem'
  button-disabled:
    backgroundColor: 'transparent'
    textColor: '{colors.seagrass-dim}'
  flap-tile:
    backgroundColor: '{colors.raven-deep}'
    textColor: '{colors.seagrass-grey}'
    typography: '{typography.flap}'
    rounded: '{rounded.tile}'
    width: '0.78em'
    height: '1.18em'
  flap-tile-accent:
    backgroundColor: '{colors.raven-deep}'
    textColor: '{colors.apricot-flare}'
  platform:
    backgroundColor: '{colors.raven-deep}'
    rounded: '{rounded.panel}'
    padding: '{spacing.panel-pad}'
  platform-playable:
    backgroundColor: '{colors.raven-lift}'
  input-text:
    backgroundColor: '{colors.raven-teal}'
    textColor: '{colors.chalk}'
    typography: '{typography.body}'
    rounded: '{rounded.control}'
    padding: '0 1rem'
    height: '2.75rem'
  settings-sheet:
    backgroundColor: '{colors.raven-deep}'
    textColor: '{colors.seagrass-grey}'
    padding: '1rem'
    width: 'min(24rem, 100vw)'
  how-to-play-ticket:
    backgroundColor: '{colors.raven-deep}'
    textColor: '{colors.seagrass-grey}'
    rounded: '1rem'
    padding: '2rem 1.25rem 1rem'
    width: 'min(26rem, 100vw - 2rem)'
  how-to-play-ticket-wide:
    padding: '2rem 2rem 1rem'
  how-to-play-title:
    textColor: '{colors.chalk}'
    typography: '{typography.title}'
  how-to-play-rule:
    textColor: '{colors.chalk}'
    typography: '{typography.body}'
  how-to-play-mini:
    backgroundColor: '{colors.raven-teal}'
    textColor: '{colors.seagrass-dim}'
    size: '2.9rem'
  brand-mark:
    backgroundColor: '{colors.raven-deep}'
    textColor: '{colors.apricot-flare}'
    width: '180px'
  brand-mark-small:
    backgroundColor: '{colors.raven-deep}'
    textColor: '{colors.apricot-flare}'
    width: '16px'
  brand-lockup:
    textColor: '{colors.chalk}'
    typography: '{typography.title}'
    height: '1.6em'
  crack-ticket:
    backgroundColor: '{colors.raven-deep}'
    textColor: '{colors.seagrass-dim}'
    rounded: '{rounded.panel}'
    height: '3.125rem'
  crack-ticket-digit:
    backgroundColor: '{colors.raven-deepest}'
    textColor: '{colors.seagrass-grey}'
    typography: '{typography.title}'
    rounded: '{rounded.cell}'
    width: '1.5rem'
    height: '2rem'
  crack-ticket-digit-cracked:
    backgroundColor: '{colors.raven-deepest}'
    textColor: '{colors.apricot-flare}'
  crack-code-stub-open:
    backgroundColor: '{colors.raven-deepest}'
    textColor: '{colors.chalk}'
    typography: '{typography.title}'
    rounded: '{rounded.cell}'
    width: '1.5rem'
    height: '2rem'
  crack-machine:
    backgroundColor: '{colors.raven-deep}'
    rounded: '{rounded.control}'
    padding: '0.75rem'
  crack-slot:
    backgroundColor: '{colors.raven-teal}'
    textColor: '{colors.chalk}'
    typography: '{typography.score}'
    rounded: '{rounded.tile}'
    width: '2.5rem'
    height: '3.25rem'
  crack-key:
    backgroundColor: '{colors.raven-teal}'
    textColor: '{colors.seagrass-grey}'
    typography: '{typography.title}'
    rounded: '{rounded.control}'
    height: '3rem'
  crack-key-hover:
    backgroundColor: '{colors.raven-lift}'
  crack-key-disabled:
    backgroundColor: '{colors.raven-teal}'
    textColor: '{colors.seagrass-dim}'
  crack-key-erase:
    typography: '{typography.body}'
    padding: '0 0.75rem'
  crack-clue-plate:
    backgroundColor: '{colors.raven-deep}'
    textColor: '{colors.seagrass-grey}'
    typography: '{typography.flap}'
    rounded: '{rounded.tile}'
    height: '1.18em'
  crack-curtain:
    backgroundColor: '{colors.raven-deep}'
    textColor: '{colors.seagrass-grey}'
    rounded: '{rounded.control}'
    padding: '2rem 1rem'
---

# Design System: Super 3T

## Overview

**Creative North Star: "The Departure Board"**

Every move is a departure. The screen reads like a station's split-flap board: a row of dark teal flap tiles announces who moves and which board they depart to ("X → 2", "X → FREE", "X WINS"), and the nine mini boards below are numbered platforms waiting for that announcement. The rule of the game (the cell you play decides where your opponent plays) is shown by the board flipping, not explained by a manual.

The world is dark, flat and quiet by default. A Raven Teal ground carries a soft wash of light and shade plus two faint torn-paper strips from the owner's artwork, so the page has atmosphere without any component competing with the board. Seagrass Grey does all the everyday work: text, strokes, both X and O. Apricot Flare is spent only on the departure (the forced board, its number, the one primary action) and on a win. Density is game-like: one screen, no scrolling during play, the board taking every pixel the layout allows.

Motion is mechanical, not decorative: flaps fall top half then bottom half and cycle through the drum to their character, staggered left to right; a closed board has its large mark drawn on; a win draws its line. A player's motion setting overrides the system one in both directions, and every effect has an instant equivalent.

**Key Characteristics:**

- Split-flap tiles with a hairline split across the middle are the signature unit: departure row, platform numbers, cells and score digits are all flaps.
- Three-colour brand palette in roughly 60 / 30 / 10 proportion (Raven Teal / Seagrass Grey / Apricot Flare), plus derived tints and shades only.
- One family, Barlow Semi Condensed, with tabular figures everywhere.
- Flat components on a softly lit ground; depth comes from tonal steps and one soft panel shadow.
- The forced target is always the most visible thing on screen, and always carries a shape cue besides colour.

## Colors

A dark teal world with one warm signal: the palette is nearly monochrome so that the single orange reads as an announcement.

### Primary

- **Apricot Flare** (apricot-flare): the departure. The forced platform's border and its flap number, the accent characters in the departure row, the primary button, the winning line and the winner's large marks. Also the text selection fill, the T of the brand mark and the chat's unread dot (see the exceptions under the One Departure Rule). Nothing else. The how-to-play ticket spends it on the same three things in miniature: the departure in its drawings, a win strike and its one primary action. On Code Crack it is the machine's next slot (where the next digit goes), the one primary action ("Probar", "Fijar código", the rematch) and a win (the digits of the ticket that cracked the code, and the code itself in the departure row at the result); never a punch, a key or a filled slot.

### Neutral

- **Raven Teal** (raven-teal): the page ground (about 60% of any screen), the text on the primary button, the field fill in settings.
- **Raven Deep** (raven-deep): platforms at rest, flap tiles, finished boards, the settings sheet.
- **Raven Deepest** (raven-deepest): panels and finished boards in the high-contrast design only. In both designs it is also the sunk surface (`--color-surface-sunk`): small flaps set into a Raven Deep panel, one step darker so they read as set in rather than laid on (Code Crack's ticket digits and the code's stub).
- **Raven Lift** (raven-lift): playable platforms, hover and pressed fills, faded grid lines on boards that cannot be played this turn; also the light half of the page wash.
- **Ink** (ink): shadows and the page vignette only, never a surface. One exception: in the high-contrast design the sunk surface steps down to Ink, because there the panels are already Raven Deepest.
- **Seagrass Grey** (seagrass-grey): body text, icons, flap characters, both X and O, primary strokes and hover outlines.
- **Seagrass Dim** (seagrass-dim): secondary strokes (grid lines, neutral outlines, button and field borders) and disabled controls; at least 3:1 on every surface.
- **Chalk** (chalk): emphasis. The title, the current player, the last-move ring, the departure preview ring and the keyboard focus ring.

### Named Rules

**The One Departure Rule.** Apricot Flare marks where the next move may go, the one primary action, and a win. At a game's end it marks the winning figure, whoever won (the computer's or the rival's too), and nothing else: a draw stays in plain flaps. A second use of orange on a screen is a bug. Two sanctioned exceptions, both by the owner's decision. The Apricot T of the brand mark in the header lockup, because the mark is drawn in the win accent and lives in the header; the mark appears once per screen, never inside the board, the departure row or a control. And the unread dot on an online room's chat button: a small Apricot disc ringed in the ground colour, shown only while the rival's messages wait unread, because a message waiting is a call to act that must read at a glance over the game. Only the dot is Apricot, never the button, the glimpse or the bubbles. Nothing else may cite either to add orange.

**The Shared Ink Rule.** X and O are both drawn in Seagrass Grey (Chalk in high contrast). Shape tells them apart, never colour; the accent is reserved for the departure. One exception, chosen by the owner: Dots and Boxes gives each player an ink derived from the palette, Verdigris `#7cc4b4` for X and Sand `#d9b98f` for O (brighter in high contrast), because its lines carry no shape; the X or O in every closed box still tells players apart without colour. Disc Drop shares the exception, also the owner's: a threat has to be read across the whole yard at a glance, so each coach is a disc in its player's ink, its X or O cut out of it so it never rests on colour alone. A second exception, also the owner's: Ship Sink gives a hit an ink of its own, Sand (`--color-hit`: `--ref-sand-300` `#d9b98f`, `--ref-sand-200` `#ecd0a6` in high contrast), on the hit cross, hit coaches, the pips of sunk trains and the outcome word in the departure row; the cross shape still tells a hit from a water dot without colour. Sand marks a hit (and a shot still waiting for its answer), never the next shot or a win: those stay Apricot.

**The Punched Shape Rule.** Code Crack's clue is a cut, never a colour or a glyph. A seat (ASIENTO: right digit, right place) is a round hole ringed in Chalk; a coach (VAGÓN: right digit, wrong place) is a V cut as a hole, ringed in Seagrass Grey; both are drawn SVG (`CrackPunch`, 1em square) filled with the ground colour, so they read as cut through to the page, the same size and centred on one line wherever they appear. Hole against V tells them apart, so they survive greyscale and high contrast; the count beside them carries the number. Never coloured pegs, unicode bullets or a hue per kind.

**The Focus Is Not The Accent Rule.** The keyboard focus ring is Chalk, 3px, offset 3px; never Apricot Flare, so focus can never be mistaken for the forced target.

**The Role Name Rule.** Code uses role tokens (`--color-target`, `--color-surface-panel`), never hue names or raw values; a new design is a new theme file overriding those roles (see `.claude/rules/design-tokens.md`).

## Typography

**Display Font:** Barlow Semi Condensed (with ui-sans-serif, system-ui fallback), served locally
**Body Font:** Barlow Semi Condensed
**Label/Mono Font:** none distinct; tabular figures (`font-variant-numeric: tabular-nums`) are set on the root

**Character:** a single condensed grotesque doing the job of station signage: bold and tight on the flaps, plain and readable in the explanatory sentence. Weights in use are 500, 600 and 700 only.

### Hierarchy

- **Flap** (700, fluid 36–60px, line-height 1): the departure row. Each character sits in its own tile.
- **Score** (700, 36px, line-height 1): series score digits, also flap tiles, on the player cards (`Players`, `@layout`), one shared component in every game. Each card (a player, and the draws between them only where a game can end drawn) takes an equal column, everything centred: the identity line (the game's mark, the name, the computer's LevelBars), the figures, and the turn tag. The game decides the mark (its X or O; the X or O in each player's ink in Dots and Boxes; none in Ship Sink, which has no symbols) and whether it has a live figure of its own: every figure on a card is the same size in every game (title size): Dots and Boxes puts each player's boxes on their card in their ink, captioned "Cajas", with the series beside it captioned "Ganadas"; Ship Sink keeps its live figures on the quay; Super 3T and the classic game show the series alone. The mode decides the names, the same everywhere a player is named in full: "Tú" for this device's player against the computer or online (unless they typed a name), the computer by its level, "Rival" online, "Jugador 1/2" or the typed names between two people here. Under the player to move, a turn tag in every game: a departure-board tile (Raven Lift, bold Chalk caption capitals, as the library's EN JUEGO, with no split line: at caption size it would strike the word out) reading "TU TURNO" / "SU TURNO" against the computer or online, "JUEGA" between two people on one device; its slot is kept on both players so the turn never shifts the cards, and no tag shows while both may move at once.
- **Title** (600, 24px, line-height 1.15): the masthead name only.
- **Body** (500, 18px, line-height 1.4): the "why" sentence under the departure row (max 60ch, fixed three-line height so a replacement never moves the board), buttons (600, primary 700), settings choices.
- **Label** (600, 14px, line-height 1.3): score labels, settings legends (700, Chalk) and field captions, small buttons.

Platform numbers and cell numbers scale with their container (platform number clamp 14–24px, 20–36px on an open board; cell hint numbers clamp 10–18px, bold).

### Named Rules

**The Tabular Everywhere Rule.** Every digit on screen is tabular so flaps and scores never shift width while cycling.

**The Sentence Case Rule.** Copy is written in sentence case at normal tracking. Capitals appear only as characters on flap tiles, where the board itself is the uppercase device.

## Layout

One screen, no scroll during play on most phones. On an upright phone the arena keeps at least the height its board needs at the full width (each game says how much); upright phones up to 860px tall tighten what surrounds it (half the gaps and block padding, departure tiles a step smaller), so on a short phone the page scrolls a little rather than shrinking the board. Phones use a single column (masthead, departure row with its sentence, the board arena, then the players and actions) inside a 16px gutter. Upright, the arena takes just the height its board needs, so the board meets the departure row above and the players below; what a tall phone has left gathers at the end, under the bottom bar, for which the page always keeps room: the games button at the left; at the right the game's actions (Undo, "Otra partida") and, online, the chat button at the far right (44px tall each). On a short phone a board whose page would scroll also fits the height the rest of the page leaves it, never below a playable size: Super 3T down to 22rem; the single boards (Classic, Dots and Boxes, Disc Drop) down to 14rem, so on a 320×568 phone their page does not scroll at all; Ship Sink and Code Crack keep their width and scroll a little (their boards and machine need it). Every game's sentence keeps two lines in the text's own line height (`2lh`), so a phone's larger text never runs it under what follows; on phones up to 860px tall it is 16px and the flap tiles a step smaller. Parts of the controls with nothing to show (no save problem, no new version) take no gap. From 48rem wide in landscape (aspect at least 5:4), and on any phone turned on its side (5:4 and under 34rem tall), the page becomes two columns: a side column of 18–26rem for masthead, departures, score and actions, and the board on the right at full viewport height; gaps and block padding open up to 32px. A phone on its side keeps the board whole: the arena is exactly the screen's height and held in place (sticky) while the side column scrolls beside it when it is taller (Code Crack's machine), with 8px block padding and gaps. The page is capped at 80rem and centred. From 87.5rem wide in landscape the game library joins as a column on the left (22rem, before a hairline rule; narrower windows reach it from the games button) that holds the page's left edge, and the page has no cap: the game, its side column and a board area of at most 42rem (the largest board), is centred in the room left on the right, so the space either side of it stays even, with 32px between the side column and the board where room is tight, opening up to 96px on big screens (`clamp(32px, 5vw − 2rem, 96px)`); it folds to a 2.75rem rail with only the games button, remembered with the preferences, and then the board takes the room back on mid-size screens. Folding animates the column's width through the grid's own columns (only the library's track changes, so they interpolate): 240ms folding, 520ms unfolding, with the out easing. The cards keep their width, so the column's edge clips them instead of squeezing them: folding, they fade at once (150ms) and drift 1.5rem left; unfolding, they fade in after 150ms and slide back from the left, as if the column uncovered them. The heading stays in the flow and fades under the edge, so the fold button travels with the edge instead of jumping. Open, the cards start 16px under the heading. On these screens the page's side padding opens to 32px, as wide as its top and the gap between its columns.

The board sizes from its arena as a size container. Every platform's 3×3 grid is square, so a platform is a card one number row taller than it is wide, and the board is three number rows taller than wide: full width on phones, as wide as the height allows on short screens, and never past 42rem on large screens (the classic board stops at 34rem, Dots and Boxes at 36rem, Ship Sink's waters at 40rem when stacked on phones and 44rem in the wide arena). The whole board sits centred in its arena both ways, as the other games' boards; the zoomed view on narrow screens fills it. Platforms sit on a 3×3 grid with a fluid 8–16px gap; inside each, the 3×3 cells are separated by 2px gaps through which the grid line colour shows. On narrow screens a single platform opens zoomed (its grid square too) with a global thumbnail above it that leads back to the full board. Movements run one after another, never crossing: after a move the open board shrinks into its slot and the other boards fade in as it lands; after a beat, the others fade out and the forced board grows from its own slot (520ms, eased in and out). A closed board draws its large mark and line once, when it closes; views rebuilt later show them already drawn.

Spacing rhythm is 4px-based: 8px inside a block, 16px between blocks, 32px between sections. Touch targets are at least 44×44px.

## Elevation & Depth

Components are flat; depth is tonal. The ground is Raven Teal under a fixed radial light (Raven Lift, top left) and a fixed vignette (Ink, bottom right), with two softened torn-paper strips (Seagrass at very low opacity, 0.2 layer opacity, 0.6px blur) running off the page edges behind everything. Panels sit one tone darker than the ground and lift with a single soft shadow. The only other shadows are drop shadows under drawn marks so a line can pass beneath them.

### Shadow Vocabulary

- **Panel lift** (`box-shadow: 0 0.375rem 1.25rem -0.25rem var(--color-shade)`): every full-size platform over the page. Not on thumbnail platforms.
- **Mark drop** (`filter: drop-shadow(0 0.25rem 0.5rem var(--color-shade))`): the large X, O or draw mark over a closed board.
- **Line drop** (`filter: drop-shadow(0 0.125rem 0.375rem var(--color-shade))`): strike lines.
- **Ticket lift** (`filter: drop-shadow(0 -0.375rem 1.5rem var(--color-shade))` as a bottom sheet on phones; `filter: drop-shadow(0 0.375rem 1.25rem var(--color-shade))`, the panel lift's offset and blur, when centred from 35rem): the how-to-play ticket only. A filter on the dialog rather than a box-shadow on the card, because the card's notch mask would cut a box-shadow.

### Named Rules

**The Atmosphere Carries No Information Rule.** The wash and the torn strips are decoration only. The high-contrast design removes them (backdrop opacity 0, no glow), and nothing is lost.

**The No Glow Rule.** No component glows. State is shown by borders, rings and tone; the only spectacle is a win (orange line and marks). One transient exception, by the author's decision, the same in every game (`spark-flicker` and `win-flash` in `styles.css`, drawn on an overlay of what closed or won: a 3px outline with the `--flash-halo` light around and inside it): a local win crackles once, an uneven chalk flicker (`--color-spark`, `--duration-spark`, about 600ms) as a Super 3T board, a Dots box or a Ship Sink ship closes; and a won game flashes the winner's figure three times in `--color-win` (`--duration-win-flash`, about 1s), one `--duration-frame` after the last thing the winning move draws starts. Only Super 3T's boards also shake, because they are platforms that move. Both are skipped with reduced motion and lose their light in high contrast (`--flash-halo: 0`); nothing stays lit.

## Shapes

Gently rounded, and smaller parts get smaller radii: cells 2px, flap tiles and rings 4px, platforms 8px, controls and fields 12px, radio dots full pill. Borders are the main state vocabulary: hairline 1px (sheet edge), line 2px (grid gaps, buttons, fields, cell rings), emphasis 3px (platform outlines, focus ring). Every flap tile is cut by a hairline split at its middle in the ground colour. Marks are round-capped strokes: X and O drawn in SVG with round caps and joins, never type glyphs; the large closing mark sits on a halo in the board colour.

## Components

### Buttons

One family on a native `<button>`: tactile, plain and condensed.

- **Shape:** gently rounded (control radius), 2px border, min height 44px, 16px inline padding. On phones (under 48rem) quieter: 38px tall, 12px inline padding, the label a step smaller, with an invisible band keeping the 44px touch target.
- **Primary:** Apricot Flare fill, Raven Teal text, weight 700. At most one per view ("Otra partida" when a game ends; every action sits at the right in every game, Undo beside it, in the phone's bottom bar; not "Revancha", which is only the loser's word). Labels stay short in every language ("Máquina", "A dos", "Online", "Confirmar"), so no button or choice grows past its row. Hover draws a 2px inset ring in Raven Teal.
- **Secondary:** transparent with a Seagrass Dim outline and Seagrass text (Undo, offered only against the computer at its first level); hover fills Raven Lift.
- **Quiet:** text only with 8px inline padding (Settings, close); hover fills Raven Lift.
- **Small:** label size text.
- **Disabled:** transparent, Raven Lift border, Seagrass Dim text, not-allowed cursor.
- **Focus:** the global Chalk ring.

### Inputs / Fields

- **Text field:** Raven Teal fill on the panel, 2px Seagrass Dim border, control radius, 44px tall, Chalk text at body size.
- **Radios and checkboxes:** drawn from tokens, 20px, 2px Seagrass Dim border on Raven Teal; a Chalk dot or check scales in when checked and the border turns Chalk; hover strengthens the border to Seagrass Grey.
- **Segmented choice:** a `ChoiceGroup` with `layout="segmented"` sets short options side by side on one track: Raven Teal, hairline Seagrass Dim border, control radius, 4px inset (`--segment-inset`). Each segment is at least 44px tall, caption size at weight 600, Seagrass Grey; the chosen one is raised in Raven Lift with Chalk text. The native radio stays underneath, invisible and covering the segment, so arrows, labels and screen readers work as for any radio group; its focus draws the focus ring on the segment.

### Settings Sheet

A native popover. On wide screens a full-height sheet on the right (up to 24rem) with a hairline left edge, sliding in from the right over the frame duration; under 35rem a departure ticket like the how-to-play one: a Raven Deep card of steady height (85% of the viewport, at most 44rem, so switching tabs never makes it jump) held 16px off the sides and the bottom, twice the panel radius, the upward ticket lift and the Ink veil; its head is the stub, torn off along a 2px dashed Raven Lift perforation with a half-circle notch on each side (placed at the head's height by `trackTear` in `@ui`). The side sheet uses the out easing and the 70% Raven Teal scrim fades with it; the ticket comes and goes as every ticket (see the how-to-play ticket's Motion, `ticket-motion`). Reduced motion drops the slide; the ticket then only fades.

- **Head:** the title, the close button and two ARIA tabs, "Game" and "App" (es "Partida", "Aplicación"): body size, weight 600, Seagrass Grey; the selected tab is Chalk with a 3px Chalk underline. Arrow keys, Home and End move between them. The head stays put above a hairline; only the section below scrolls.
- **Sections:** the sheet is shared by every game (`SettingsSheet` in `@layout`). Game opens with the game's own settings (projected: for Super 3T, "How to play", which hides the sheet before reopening the ticket so the two modals never stack, "Tactical challenges", hints and opening the forced board), then who plays (mode and level, saved per game), player names and New series. App holds language, motion and design. Choices with short labels use the segmented choice; groups are 32px apart, each under a Chalk legend. A 2.5rem fade at the section's foot shows that more follows, and goes once the end is reached (scroll-driven; without support there is no fade). Touch screens hide the section's scrollbar.
- **Phones:** a 40×5px Seagrass Dim grip tops the sheet, and the head is its drag handle: dragging down follows the finger; releasing past a quarter of the sheet's height, or with a quick flick, closes it, otherwise it springs back (`swipeToClose` in `@ui`).
- **Scrollbars:** across the app, thin Seagrass Dim rails on a clear track (`scrollbar-color`, with WebKit parts where it is unsupported).

### Opponent Levels

The computer opponent is named after its level, a rank that says how strong it plays: Novato, Veterano, Maestro (Rookie, Veteran, Master). The name replaces "Rival" wherever the opponent is named: the score, the status sentences, the line and cell labels and the history. Beside its name in the score and in the settings' level choice, `LevelBars` (`@ui`) shows the level as three rising bars, filled up to it (one, two or all three), in the text's own colour: shape, not colour, so it never competes with the player inks or Apricot. Screen readers hear the level in words after the name ("Maestro, Avanzado").

### Update Notice

When a new version of the installed app is ready, a quiet ticket offers it in the page's flow: under the save notice in the controls column (the thumb zone on phones); never floating over the controls. Raven Deep with a hairline Seagrass edge, the panel radius and lift, a caption-size Chalk sentence and one secondary "Actualizar" button, which reads "Actualizando…" while it switches. It never shows while a save is under way; if the game could not be saved, the sentence warns that the last moves would be lost and the button reads "Actualizar igualmente". A broken cached version reloads by itself, without asking, once no save is under way. It rises in once (240ms), not under reduced motion.

### Page Changes

Moving between pages (a game, a challenge, another game; the history is a ticket over its game, not a page change) uses the router's view transitions: the page's content fades out in 150ms and the new one fades in with a 0.75rem rise in 240ms, while the torn-paper backdrop, the same on both pages, stays put. The named layer (`view-transition-name: page`) is each page's full-width host, never its inner column (80rem in a game), so neither snapshot is stretched into the other's box; the library aside is a layer of its own (`library`) and stays still between games. A game arrives already in place: its route reads the saved game before the page renders (`preloadMatch`), and the other games' code is preloaded in the background, so a first visit does not wait for it. The settings sheet and the games dialog slide in with their backdrop fading on wider screens; on phones they are tickets and move as every ticket does. Every one is skipped under reduced motion (a ticket keeps only its fade).

### Launcher

The screen every start lands on (`/`, `@launcher`), a departure hall before boarding: it shows only this device's records, so it is there at once, offline too. A link into a game or a room skips it. One column on phones, centred in the height; two on wide screens (name and ticket on the left, games on the right), centred as one.

- **Head:** the other language as a quiet small button at the top right ("English" / "Español", in that language). No settings, library or games button: the games are on the page.
- **Name:** the header lockup at display size (`--brand-size`, fluid 44–72px, line height 1), not a link (it is home). After the page shows (0.4s) its flaps spell TIP, TAP, TOE once and fold away: the screen's one authored moment.
- **Ticket (the next trip):** the app's ticket laid in the page (Raven Deep, twice the panel radius, the notches and the dashed Raven Lift perforation, the ticket's downward lift), a region named "Tu próximo viaje". Above the perforation, three columns: the game's library scene framed square (4.5rem, on the done surface), then its name at title size (Chalk), one body line (who plays: "A dos", or "Máquina · Novato"; the first time, the game's blurb) and the departure-board tag stamped over the ticket's top right corner, tilted 6°, as the library's ("EN JUEGO", or "TERMINADA" when the series' last game is over; none before the first move), then the series' score in split-flap digits at the score cards' size, "4 – 2", the draws in a caption under them ("Tablas 1"), read whole by screen readers; no score before anything was played. Below the perforation the actions, right-aligned: the one Apricot action ("Continuar", or "Jugar" the first time, Super 3T; named with its game, "Continuar: Cajas") and, on the left, the way back to the latest room this device holds a seat in (a secondary button "Sala de Ship Sink" led by the online panel's presence ring, Seagrass, never the accent). Rooms saved more than a week ago are not offered.
- **Games (the hall's counter):** "Juegos" (caption, uppercase, tracked) over every game as a ticket dropped on a counter: three, then two, centred, each tilted its own way (between −4° and 4°) and dropped a little higher or lower. A ticket is a Raven Deep card (hairline Seagrass Dim edge, panel radius, panel lift) holding the game's scene framed square on the done surface, its platform number (1–5, catalogue order) as a flap tile in the scene's corner, and its name in caption semibold Chalk. On phones they are small (27% of the column) and only touch at their corners, so every name shows; where the column has room (from 30rem, the wide layout) they grow to 36%, overlap their neighbours and the row below, and add their blurb. Under the pointer or focus a ticket straightens, lifts 6px and grows 4%, above its neighbours (the Chalk focus ring).
- **Tapes:** behind the tickets two tapes cross the hall from edge to edge, their ends fading out: one Raven on Chalk rising at −7° running each game and its line ("Super 3T → Nueve tableros: …"), one Chalk on Raven Lift between dashed Seagrass Dim edges falling at 5° the other way running the hall's call and the names ("Próximas salidas · Super 3T · …"), caption bold uppercase, tracked, with the panel lift. They slide slowly (48s and 36s a loop) and stop under reduced motion. Decorative (`aria-hidden`): the tickets carry every word. They and the tilted tickets are the launcher's own exception to the flat world, never used elsewhere.
- **Later (accounts, rooms, friends):** the account in the head and under the ticket rows for open rooms and requests, never a second Apricot action.

### Account

The player's account (`@account`, `@profile`): a ticket to sign in or create one, the season pass at `/account`, and opening an emailed link.

- **Entries:** the account leads the launcher's head, at its left (the language at its right), in sight without scrolling on a phone: a pill as an account reads in any app (Raven Deep, a hairline Seagrass Dim edge, the panel lift, 44px tall) holding the avatar's photo in a 36px circle and the alias in Chalk semibold, named "Tu cuenta: <alias>", to `/account`; a guest's shows the neutral avatar and "Entrar" and opens the ticket (on "Crear cuenta" on a device nobody signed in on, on "Entrar" otherwise). Never the accent.
- **Ticket** (`AccountTicket`, the app's `Ticket`, dismissable): the stub every ticket has (grip, "Tu cuenta" at title size, the quiet close cross, dashed perforation), then the way in as a segmented choice ("Crear cuenta" | "Entrar"), the fields (the design system's text field, a caption label in Chalk semibold over each) and a notes line, then under the tear one Apricot action. Creating: alias (its rule in a caption under it; wrong, the rule turns Chalk semibold with a ×, never the accent) and email, "Crear cuenta" with "Después, tu dispositivo guardará una passkey." beside it; a device without passkeys gets the link at once, and a passkey dialog that ends without one offers "Crear con un enlace". Signing in: "Con tu huella, tu cara o tu PIN." over "o con un enlace" between hairlines, the email field and a secondary "Enviarme un enlace" (then "Enlace enviado a …", and "Reenviar en 60 s" counting down), "Entrar con passkey" under the tear. Refusals read in the notes line in Chalk (`role="alert"`).
- **Season pass** (`/account`): "← Inicio" and "Tu abono" at title size; the pass is a ticket laid in the page (Raven Deep, twice the panel radius, notches and the dashed perforation, the ticket's lift), as an ID card: at its left the photo, the avatar worn in a 88px square with the panel radius, a hairline Seagrass frame and the panel lift, "Cambiar avatar" (quiet, small) under it; beside it the alias in split-flap tiles at title size on Raven Teal tiles (wrapping past ten) over a departure-board tag "DESDE NOV 2026", and under the perforation the email with its state ("Email verificado" in Chalk, or "Email sin verificar") and "Tus partidas online aparecerán aquí." until the results' API. Beside it on wide screens (under it on phones), "Cuenta": a new alias (label, the field and a secondary "Guardar" on one line, the rule under them), "Cerrar sesión" (secondary) and "Borrar cuenta" (quiet), which asks for the alias typed before "Borrar para siempre" works. A guest gets the two ways in instead.
- **Season:** the pass carries the season's totals over every game (Jugadas, Ganadas, Online) in split-flap digits at title size, a caption over each; under the tear, how many were online and how many came from a device. Under the pass ("Por juego"; on wide screens the right column) a row of pills, one per game played, the most played chosen, the chosen one in Chalk; its four figures (Jugadas, Ganadas, Perdidas, Tablas) on panel cards; then "Últimas partidas", a panel list: the rival's avatar (a dashed circle when it has none), its name (the alias, "Invitado", "Máquina · Nivel" or "A dos"), the date and "online" or "de un dispositivo", and how it ended as a departure-board tag, a win in Chalk.
- **Importing this device:** a game saved while signed in carries the account (`playerId` on the device's seat) and goes to it by itself, after each page change and before the pass reads the season. Games played here without an account (against the computer or for two; never online ones, a room already kept those) are offered on the pass: "Este dispositivo guarda N partidas jugadas sin cuenta. ¿Son tuyas?" and "Importar este dispositivo", the page's one Apricot action. They come in unverified ("de un dispositivo"), each once; a polite note says how many came, and the action goes.
- **Season loading and empty:** while the season loads, the pass's total flaps stay blank and turn to the figures when they arrive; the season's place shows its outline in dashed hairlines (pills, four figure cards, three rows), breathing slowly, with "Cargando tu temporada…". With no game yet the outline stays still, with a line saying the figures by game and the latest games show there after the first game. The season arrives with a short fade.
- **Avatar frame and viewer:** every avatar carries one frame, drawn over its picture's edge and following its shape (`--avatar-frame`, 2px Seagrass Dim), the picture a hair larger than it; Seagrass Grey under the pointer, 3px Chalk on the one worn. The gallery's photos have no border of their own; no photo (the neutral traveller) is a pill on its own row above the twelve travellers, three rows of four. The pass photo is a button ("Ver tu avatar", zoom cursor) that opens the avatar large on a centred ticket: its name as the title, the picture up to 22rem, and "Cambiar avatar" at the end under the tear.
- **Focus mode:** every game has it, first in its masthead (four corners opening out, "Modo foco"). The masthead (title, history, settings, the games' menu, the account) fades while its row closes, so the departure board, the board and the score rise in one movement; the chat's button and, on wide screens, the library go too. The departure board, the players and the game's actions stay. On phones the game sits in the middle of the screen. The way back is a quiet round button in the top corner (the corners turned in), with the chat's apricot dot when messages wait; Escape also leaves. Entering asks the browser for its full screen where it has one (not iPhone Safari, nor the installed app); leaving the browser's full screen leaves focus. Remembered on the device. Under reduced motion it switches at once.
- **A narrow masthead:** where the buttons with their words do not fit beside the title (landscape phones), they take a second line, at its end.
- **The games' catalogue** (`/games`): every game, the launcher's counter holding only the featured ones (`featuredGames()`, today the first five, the one place to change when they rotate). The launcher and the catalogue are two slides on one rail, each turned by the same floating disc (`DeckArrow` in `@ui`, 44px, the games' and chat's twin), mirrored: on the launcher ("Todos los juegos") at the right edge half-way down on wide screens, its arrow pointing right and nudging twice toward it under the pointer, and at the bottom centre on phones, the arrow down, bobbing once as the page settles; on the catalogue ("Volver al inicio") at the left edge, the arrow left, and at the top centre on phones, between the title and the count, the arrow up. Both stand clear of the edge (1.5 to 3rem; the catalogue's tickets keep clear of it on both sides). The page change is one movement (`data.deck` on both routes, `carousel-forward` or `-back` on the root for that view transition): the page going slides away whole as the next comes in whole beside it, so they never overlap, while the ground stays still (the page wash on the root; the torn paper in its own `backdrop` group, under the page's). Sideways on wide screens, up or down on phones, 560ms on a curve that leaves and settles gently (`cubic-bezier(0.65, 0, 0.35, 1)`), no cross-fade; the tickets travel with the page already in place (their own staggered rise is for the catalogue opened from its address). On a phone, pulling up past the launcher's end goes there (`edgeSwipe`, 60px, the arrow following the finger), and pulling down at the catalogue's top comes back, its arrow following too, the browser's pull-to-refresh held off while it is open (`overscroll-behavior-y: contain`); a touch away from the edge is never taken over. The catalogue: "Juegos" and the count in flaps, then the tickets on the raised surface, standing off the hall with room between them. Wide screens: a grid of upright tickets from 15rem (2rem between rows, 1.5rem between columns), the scene 4:3 with the platform's flap, notched where the stub begins; under the tear the name, the line, how it is played (pills: Máquina, A dos, Online) and a row of facts (≈ minutes, difficulty bars, the record against the computer here in flaps or "Sin jugar"). Phones: one ticket a row, lying down: the scene square at the left, the stub at its right along a vertical perforation, notched at the top and bottom. "En juego" stamped tilted on a game with one under way. Each ticket is one link, named in full for screen readers; it lifts under the pointer. Reduced motion: a cross-fade, no stagger.
- **The account everywhere:** one pill (`app-account-button`): the avatar in a circle and the alias, opening the pass, or the faceless traveller and "Entrar" for a guest, opening the sign-in ticket. On the launcher's head as the full pill, slim (36px tall, a 44px target): the avatar a 28px circle with no ring of its own, the alias at the caption's size; at the end of every game's masthead compact: just the avatar's circle in a 44px target, its frame lighter under the pointer (the alias is in its name). A device someone signed in on shows the last account seen from the first frame, confirmed by the API after. In a game, the account's player card is named by its alias (no avatar at the card's size).
- **Faces of who plays without an account** (`app-player-face`, `public/avatars/`): the station's automaton at each level (`computer-beginner`, `-intermediate`, `-advanced`: one, two or three signal lamps lit in Apricot, the lamps doing the levels' work like the bars) and the two faceless travellers (`player-1` with an X strap, `player-2` with an O badge). Never offered as an account's avatar. Shown where there is room for a face: the rival in the pass's latest games (the computer at its level; a guest or the other person here as player 2), each level's row in a game's history (before its bars), and each level in Settings: the face at 1.25rem, the name and the bars on one line that never wraps, the whole segment under the mouse showing the level's card (the face large, how it plays). Not on the player cards, too small for a face.
- **Hover cards** (`app-hover-card`): under a resting mouse (after 400ms) or the keyboard's focus (never a focus a tap or the page moved there), a small ticket by the trigger (under it, above when there is no room, always on screen), kept while the pointer moves into it; touch never opens one, a tap does what the trigger does. A visual extra, hidden from assistive tech: what it says is on the page it leads to. The account's card on its pill and circle: the avatar at 4rem beside the alias, the traveller worn and since when; under the tear the season's totals, in a game that game's figures (read when it opens), and "Pulsa para ver tu abono"; a guest's says its games stay on the device and "Pulsa para entrar". The computer's card on its faces (a game's history, the pass's latest games): the face at 4rem, the level's name and bars, how it plays, and the record against it where the page has it.
- **The pass's way back:** "← Volver" returns to the screen the pass was opened from (a game, the launcher); opened straight from an address, it goes to the launcher.
- **Avatars:** thirteen, `@protocol`'s `AVATARS`: the neutral one by default (a faceless traveller drawn in the palette, `public/avatars/neutral.svg`) and twelve of the station's travellers, made as pictures (`public/avatars/<id>.webp`, 512px, flat, in the palette); a picture missing shows the neutral one. "Cambiar avatar" opens the gallery on a centred ticket (the stub, "Elige tu avatar"): photos four a row (auto-fill from 4.5rem), each a button named after its avatar ("Marinera") with a 2px Seagrass Dim frame, Seagrass Grey on hover, the one worn pressed and framed 3px in Chalk; under the tear the worn one's name. Choosing wears it at once and closes the ticket.
- **Emailed link** (`/account/link?token=…`): one centred line, "Abriendo tu enlace…", then the profile in its place; a link used or expired says so and offers "Inicio".

### Masthead on Small Phones

The name in a game's masthead is a link to the launcher (`/`), named "Super 3T", with the Chalk focus ring. Below 30rem the masthead's buttons (Juegos, Historial, Ajustes) keep only their icons, their names left for screen readers, so the brand's TIP·TAP·TOE flaps have room to unfold.

### Game Library

The family of games (`GameLibrary` in `@library`), the one way to switch games. On wide landscape screens it is the page's left-hand aside under a "Juegos" heading, with a fold button (a panel icon; "Ocultar juegos" / "Mostrar juegos", `aria-expanded`); elsewhere a "Juegos" button opens it in a native modal dialog: in the masthead on tablets and narrow windows, where it opens a right sheet; on phones a floating button at the bottom left, the chat button's twin (a 44px round Charcoal disc, hairline edge, panel lift, holding a drawn game-controller icon at title size, about 26px, named "Juegos" for screen readers); the current game is scrolled into view on opening; whose departure ticket (as Settings: inset card, notched perforation under the "Juegos" head, Ink veil) rises and leaves as every ticket does (`ticket-motion`) (focus trapped, Escape or a backdrop click closes it, following a game closes it too). Super 3T, the main game, leads as a banner: a wider preview, the name at title size and a one-line blurb (no tag above the name: size carries it). The other games follow as cards (preview, name, blurb), two side by side under the banner in both the aside and the dialog (from an 18rem container). Every preview is a drawn SVG scene of the game mid-play on the done surface (Super 3T with closed boards and the target board, the classic game with its winning strike, Dots and Boxes in the player inks, Ship Sink's waters with water dots, Sand hits, a wreck and the Apricot aimed cell), so it follows the design and high contrast. Cards are links in Raven Deep with a hairline Seagrass Dim edge, Raven Lift and a Seagrass edge on hover, the Chalk focus ring; the game on screen has a Chalk edge, `aria-current="page"` and an "EN JUEGO" tag stamped on the card: a departure-board tile (Raven Lift, the flap's hairline split, bold uppercase Chalk caption, a hairline Seagrass edge, the panel lift) pinned over its top right corner, hanging past the edge and tilted 6°, as a mark on a ticket. Every game is saved, so switching never asks.

### Online Panel

An online game's room shows in the masthead as a quiet "Sala" link, before the page's own actions, with one presence dot (signal green, `--color-online`, inside a soft halo of the same green while both players are connected; a Seagrass ring otherwise: the shape still tells them apart, never the accent), named for screen readers by the room's note ("Sala: todo en orden", "Sala: Sin conexión. Reintentando…"). It opens your rooms (below). What needs acting on shows on wide screens in the page's own flow, under the score (the whole panel: both players, the link in its field). On phones and upright tablets it is a bar docked at the bottom between the floating buttons (the games' at the left, the chat's at the right), at their height: a pill on the raised surface with a hairline edge and the panel lift, the rival's dot (its shape as on the panel: filled in the room, a ring away, a dashed ring not in yet) and one short line made to fit ("Esperando a tu rival", "Rival fuera de la sala", "Sin conexión…", "Saliste de la sala") and at most one action at its end, a pill inside the pill: "Compartir" (Apricot, the one move while the rival has not come: the device's share sheet, or the link copied), "Volver", "Reintentar", or "Jugar aquí" for a room gone. While the rival has not come the chat's button steps aside (nobody to talk to) and the bar reaches the right gutter. What needs acting on shows at once; a passing state (a reconnection, the rival away) only once it lasts 1.5s, so a blink of the network never flickers it. Nothing to scroll to, nothing over the board; it rises in over the frame duration and goes in focus mode.

**Your rooms** (`/rooms`, "Tus salas"): every room this device holds a seat in, newest first, one ticket each in a single column (up to 40rem): the game's scene framed square as the launcher's ticket, the game's name, how it stands (asked of the server as the page opens: "Esperando a tu rival", or "Contra Ana" with the rival's dot, signal green in the room or a ring away, and the score in title-size figures; "Esta sala ya no existe" set back), and whose it is and when it was last used ("La creaste tú · hace 2 h", "Te invitaron · ayer"). Under the perforation its actions, quiet but for "Entrar" (secondary, at the end), which takes the seat back without asking: "Copiar invitación" while the rival has not come (the creator's), "Eliminar" (the creator's: closes the room for both, its players hear it as expired) or "Salir" (a guest's: forgets the seat here, the room goes on), each asked twice ("¿Eliminar? Pulsa otra vez", the word in Chalk); a gone room only "Quitar"; a room the server cannot be asked about, or that failed to close, offers "Quitar" too, so the list never holds a room it cannot let go of. A room kept for a game this version cannot play (one renamed since) is forgotten when the list is read. No Apricot: nothing here is the one move. With no rooms, a dashed outline says so and how to make one. The launcher's ticket leads here ("Tus salas (2)") when the device holds any; "← Volver" returns where it was opened from.

An online game (`/<game>/online/:room`) adds one panel to the controls, in the Update Notice's language: Raven Deep, a hairline Seagrass edge, the panel radius and lift, caption size. Its head lists both players' presence, "Tú" and "Rival" in semibold Chalk with a word after them, and holds the quiet way out on the right ("Salir de la sala", which replaces its history entry so the back button skips the room). Presence is a shape first: a filled signal-green dot connected, a Seagrass ring without connection, a dashed ring for a rival not in yet. One Chalk sentence follows only when something needs saying (reconnecting, the rival gone, a problem with the room); while the rival is on the way, the room's link sits in a field with "Copiar enlace" (or "Compartir" where the device shares), the one Apricot action on the panel. Coming back to a room left inside the app (the back button, the link again) never reconnects silently: the panel says "Saliste de esta sala." and offers "Volver a la sala" (secondary). Online there is no undo, no save line and no setup in Settings; the score names the players "Tú" and "Rival", or by their account's alias when they joined signed in (the panel's head too), and sentences use that alias, the name typed on this device or the symbol.

### Room Chat

An online room adds a chat between its two players: free text, plain, never rendered as markup. Its button is a round Charcoal (raised surface) disc with a hairline edge and the panel lift, holding a line icon of a speech bubble; it floats at the bottom right of a phone above the controls (the page keeps room for it at its end) and sits in the side column's flow under the score on wide screens. While the rival's messages wait unread, an Apricot dot sits on its top right corner, ringed in the ground colour (the One Departure Rule's second exception); its name says the count ("Chat, 2 sin leer").

A message that comes in while the chat is closed is glimpsed at the top of the screen, over the game, for about four seconds: a small Raven Deep card with a Chalk hairline and the panel lift, "Rival" in caption semibold over two lines of the message at most. It slides down into place and back up as it goes (reduced motion: no travel); a tap opens the chat, and it is announced politely to screen readers. Then only the dot remains.

The conversation is a tall How-to-play Ticket: the whole screen inside the gutters on phones, a tall centred card on wide screens; a tap outside it closes it as "Cerrar" and Escape do, with the ticket's own exit. Its stub matches every other ticket's (settings, games, history): the grip, "Chat" at title size and the quiet close cross, over a dashed perforation. The bubbles run oldest first: the rival's on the left, the ground colour with a Seagrass hairline (a ticket's dark face); this player's on the right, a Chalk stub with dark ink, so whose is whose reads at a glance without a new colour. A writer's messages within three minutes form a group: 3px apart, the corners on the writer's side closed up (but the first one's top), and one time in caption under the last; a new group starts a full stack below. A message on its way is dimmed with "Enviando…"; one the room did not keep says why and offers "Reintentar" and "Descartar" (quiet). The composer sits at the tear line: a field that grows to a few lines (Enter sends, Shift+Enter breaks the line), a countdown of characters left from 40, and "Enviar", the ticket's one primary action. The keyboard resizes the page on phones, so the composer stays above it.

### Save Notice and History

- **Save notice:** silent while saves succeed (every game is kept on this device, so a routine save says nothing and takes no room). A failed save shows a caption line under the game's actions: Chalk text behind a 3px Chalk left rule (the challenge attempt line's language), with "Try again" (secondary, small) for a full disk or a failure and "Reload" when another tab moved the game on. A browser that keeps nothing says so once.
- **History button:** a quiet small button with a history icon, "History" (es "Historial"), beside Settings in the masthead of every game.
- **History page** (`/<game>/history`): the masthead with "Back to the game", the title "Super 3T history" (es "Historial de Super 3T"), then a table of results against the computer by level (Wins, Draws, Losses; hairline rows, figures in semibold Chalk, tabular), the count of games for two people, and the ten latest finished games as hairline rows: the result in semibold Chalk on the left ("You won", "You lost", "Draw", or "Player 1 wins"), then the setup and, in caption size, the date and the number of moves. No accent colour: the page reports, it does not signal.

### Dots Board

Dots and Boxes (`/dots`) uses the shared game page. The board is one square platform in Raven Lift, as big as the arena allows (at most 36rem), with small Seagrass dots (mid-tone on purpose: bright discs at the crossings of a dark grid make the eye see dark dots flicker, the scintillating grid) and, between them, every line still to draw as a thin dotted Seagrass Dim guide, so the board reads as dots waiting to be joined. A tap or click anywhere on the platform, its margin included (a finger aiming at an edge line often lands just outside the dots), draws the line nearest the pointer, within half a box (thin lines would otherwise have overlapping hit areas at the dots), and that line is previewed in dotted Chalk under the pointer; each line is also a native button for the keyboard (one tab stop on a free line, arrows, Home and End, Enter) with the Chalk focus ring. A drawn line takes its player's ink (Verdigris for X, Sand for O) with the line drop shadow and grows from its first dot to the second; the last line wears a hairline Chalk ring. A closed box fills with a soft diagonal hatch in its player's ink (1.5px lines every 6px at 55%, the family's hatch, as in the history's stats), set 7% inside its lines, under the player's X or O drawn on in the same ink with a halo of the board's own ground (no tile and no drop shadow, which darkened the whole square), and a brief Chalk spark; at the end, as in Super 3T, the board steps back to the done surface and the winner's figure shows in Apricot: each winning box drops its tile and draws its mark and all four sides in Apricot, whoever drew them, while the loser's boxes and lines step back (a draw dims nothing). When the winning line has just been drawn, each winning box flashes three times with Super 3T's win spark: an Apricot outline with its glow, after the closing spark. The departure row says who draws next, as in the classic game: the mover's X or O in their ink, an arrow and "JUEGA" (every free line is where they may draw); a box just closed replays the mover's symbol. At the end it reads "x GANA" in Apricot, as in Super 3T. The boxes are each player's score, on their card in their ink (a box just closed replays the mover's count from blank), with the series beside them; the game has no draws (both sizes have an odd number of boxes). One sentence says what the last line did, and screen readers hear it with the box count. Settings add the board size (3×3 or 5×5 boxes) and the game's own how-to-play ticket with four rules drawn in the players' inks; the history keeps one results table per board size. Motion is off under reduced motion.

### Classic Board

The classic tic tac toe (`/classic`) uses the same page as Super 3T (`GameLayout` in `@layout`: masthead, status row, arena, controls) and the same pieces: the departure row reads "X → PLAYS" (es "JUEGA") and turns to the result like Super 3T's, one sentence names the last move, and the score and actions are shared. The board is one large platform, square and as big as the arena allows (at most 34rem), in Raven Lift with the shared grid lines, cells (`BoardCell`), flap marks and the round-capped Apricot strike line through the winning line's centres; a finished game steps the board back to the done surface. Arrow keys move a single roving cell, Home and End jump to its corners.

### Ship Sink Board

Ship Sink (`/fleet`) uses the shared game page against the computer or online only: the fleets are hidden information, so there is no two-people mode on one device, and the actions drop the Undo row (as online play does). The game has no draws, so its player cards show the two players only, with no X or O (Ship Sink has no symbols); the quay's rows are headed by the same names as the cards ("Novato", "Tú"), each with its ships afloat and trains.

- **Waters:** a 10×10 board of Raven Deep cells (cell radius) on 2px gaps, standing on a Raven Lift platform with panel padding, the panel radius and the panel lift, as the other games' boards. Rows A–J and columns 1–10 run along the top and left in bold caption-size Seagrass (4.5:1 on the platform: the coordinates are how a cell is found); the aimed cell's row and column labels turn Apricot. Each cell is a native button, one in the tab order: arrows move, Home and End jump to the corners, Enter, Space or a tap picks; the cursor is a crosshair and hover fills Raven Lift (never over a ship). A tap on a cell already fired at is refused in the sentence, never silently.
- **Marks:** water is a small Seagrass Dim dot (22% of the cell); a hit is a round-capped Sand cross; a sunk ship's cells drop to the done surface (Raven Deepest in high contrast) under a 2px Chalk outline around the whole ship, its crosses still in Sand; the ship just sunk crackles once (the family's spark). Once a player has sunk the whole fleet, the waters they emptied show the winning figure, whoever won: every wreck's outline and cross in Apricot, flashing three times as the last shot lands (the family's win flash), and the last shot's ring goes. The water around a ship, where no other ship may go (ships never touch), is a soft diagonal hatch of Seagrass Dim at 30%: a zone, not a mark, so it never reads as a shot. It shows around sunk ships and, while placing, around every ship. A shot sent online and not yet answered pulses a thin Sand ring.
- **Aim:** the aimed cell carries a 3px Apricot ring at tile radius, the shape cue besides the colour; a second tap on it, or the Fire button, fires. The aimed cell, its labels, Fire and the win are the screen's only Apricot.
- **Own waters:** your ships are Seagrass Dim capsules (pill radius) under the marks, the cells over them see-through; the rival's last shot at you wears the shared 2px Chalk last-move ring. In battle these waters are a compact thumbnail (1px gaps, no labels, hairline wreck outline and ring).
- **Trains:** each fleet is a row of trains, one per ship, each a run of small flap coaches (cell radius, the flap's hairline split in the ground colour, 2px apart). The rival's coaches are blank Raven Lift with a 1px Seagrass Dim edge until the ship sinks; your coaches are Seagrass Dim and turn Sand when hit. A sunk train is the strongest state: every coach Sand inside a 2px Chalk outline, as the wreck is outlined on the board, so a sunk fleet never reads calmer than a hit one. Both fleets read as two equal rows of one board: the name in caption, its count afloat in bold Chalk caption at the row's end ("3 a flote"), the trains on one line beneath, so the two compare at a glance.
- **Departure row:** it announces the shot: the cell and the outcome ("F4 TOCADO"; who fired is the sentence's, a symbol here read as a hit's cross), the hit or sinking word in Sand, water in plain flaps; the end reads "VICTORIA" in Apricot or "DERROTA" in plain flaps; placement reads "FLOTA". Tiles shrink to fit up to twelve in the column. The sentence below is fixed at two lines; when the turn comes back after the rival's miss it says both ("B2: agua. Novato dispara a B4: agua. Tu turno."), and before the first shot of a rival who fires first, "Dispara Novato: espera tu turno."
- **Phones:** the rival's row on one line (name, ships afloat, then the trains), the enemy waters at the full width, then the quay, the same at every width: the own-waters thumbnail (5.5rem) and your row beside it, read like the rival's, with Fire under that row at the right: right under the board, in the thumb's reach. The rematch comes where every game keeps its actions (`GameActions`), at the right of the bottom bar. The waters are the same size while placing and in battle: the page's width, unless the phone is too short for the battle's first view (masthead, departure row, rival row, board, quay and Fire, the floating buttons), never under 17rem; on a short phone the player cards fall below the fold. Coaches size themselves so a whole fleet keeps to one line. From 48rem landscape (5:4) the side column reads status, the two fleet rows, your waters (an 8.5rem thumbnail captioned "Tus aguas"), the score, and the actions at the column's right (Fire, then the rematch), as in every game. The waters take the arena's whole height, at most 44rem.
- **Magnifier:** the own-waters thumbnail is a button (zoom-in cursor, `aria-pressed`) with a small lens badge just past its bottom-right corner, covering no cell (Raven Lift disc, a 2px ring in the ground colour, the lens in Chalk); the rival's last shot on it wears a full 2px Chalk ring. A tap swaps the boards: the big board shows your waters under a header ("Tus aguas" in bold Chalk caption, a quiet "Volver a las aguas enemigas"), the thumbnail the enemy's; on phones the header takes the rival row's place. Nothing is fired meanwhile, the aim waits for the way back, and a new game forgets the swap.
- **Placement:** the fleet arrives placed at random. Your waters fill the arena with the hatch around every ship; a ship can be dragged by any of its cells (finger or mouse; grab and grabbing cursors, no page pan from a ship) and follows the pointer cell by cell, settling in the nearest room within two cells that fits, where it stays when released. Tapping a ship selects it (Seagrass Grey capsule) and a tap elsewhere moves it there, keeping its orientation: its bow on the tapped cell, or slid back from the edge so it ends on it (a tap on J10 lays a horizontal carrier on J6–J10). Rotate turns it about its middle and, when it does not fit as it stands, settles it in the nearest room. Right under the board, a caption-size note names the chosen ship, or the problem in Chalk, then the actions: Rotate and Shuffle (secondary) on the left, Confirm fleet (primary) on the right.
- **How to play:** the shared ticket with four rules drawn in the board's own marks: Seagrass Dim capsules, a water dot beside a Sand cross, a Sand cross beside the Apricot aim, a wreck under Apricot crosses for the win.

### Code Crack Board

Code Crack (`/crack`, bulls and cows) uses the shared game page: every guess is a train ticket the conductor punches, stacked as a roll under the departure row. Never coloured pegs beside a grid of rows.

- **Punched ticket:** a Raven Deep strip (`--color-surface-panel`), 3.125rem tall, at the panel radius, cut on both sides by a half-round notch (0.4375rem, a CSS mask reading alpha only, so the ground shows through). From the left: its number in bold caption Seagrass Dim, the guess on small flaps (up to 1.5 × 2rem, narrowing with the roll's width so five digits fit a 320px phone, cell radius, the sunk surface, bold title-size Seagrass Grey digits, the family's hairline split in the ground colour, 3px apart), then the stub behind a 2px dashed Raven Lift tear line that runs the ticket's full height. The stub has a fixed width per code length (room for as many punches as the code has digits, `--punches`, set by the roll; each punch up to 1.37rem, narrowing with the roll), so every tear line lines up down the roll. On it the punches, 0.875rem each and 0.375rem apart on the stub's middle line (the Punched Shape Rule: a round hole ringed in Chalk per seat, then a V ringed in Seagrass Grey per coach) and, at its end, the count ("1 · 2") in bold caption Seagrass Dim. Against the computer at its first level, while the person cracks its code, the ticket grows to 3.625rem and each digit carries its own 0.625rem punch just under its flap (hole in its seat, V elsewhere on the train) and a digit off the train turns Seagrass Dim, so what to keep, move or drop reads at a glance; screen readers hear it after the clue ("0 in its seat, 2 off the train"). A ticket still waiting for the room's answer shows a quiet dashed pill in the line colour where the punches will go. The ticket that cracked the code turns its digits Apricot (`--color-win`).
- **Ticket roll:** the arena. Over it, while the game goes on, the code's stub: a sentence-case caption label in Seagrass Dim ("Código precintado", "Tu código") and one sunk flap per digit, blank while sealed, the setter's own code in Chalk. Once the game is over the stub goes: the departure row shows the code. Below, the tickets newest on top, 6px apart, scrolling past what fits (thin Seagrass Dim rail) and fading over the last 1.5rem at the foot. Before the first guess, one centred Seagrass Dim sentence says how many tickets there are. A ticket printed while the roll is on screen slides up 0.75rem out of a clip over the frame duration, then each punch scales in (quick duration, a step apart) once it has landed; reduced motion shows it at once.
- **Ticket machine:** in the controls, a Raven Deep panel at the control radius with the panel lift and 12px padding. Its head row: the ticket's number ("Billete 04 / 10", or the setter's "Tu código") in sentence-case caption Seagrass Dim, and the blank ticket's slots (up to 2.5 × 3.25rem and score-size digits, scaling with the machine's width so five fit a 320px phone; tile radius, the ground colour, bold Chalk digits, about 5px apart): empty slots dashed 2px in the line colour, filled ones solid in the strong line, the next one solid Apricot (`--color-target`). Under it a 0–9 keypad on five equal columns (3rem keys, hairline line-colour border, control radius, the ground, bold title-size Seagrass Grey, Raven Lift on hover and press, the Chalk focus ring); "Borrar" is a sixth column spanning both rows at body size and weight 500, so it takes no row from the roll. A digit already on the ticket is disabled (Raven Lift border, Seagrass Dim); typing digits, Backspace and Enter work as the keys do. The one primary action ("Probar", or "Fijar código" while setting) sits where every game keeps its actions (`GameActions`), disabled until the ticket is full, then gives its slot to the shared rematch.
- **Departure row:** it announces the last guess on the flaps and, beside it, the clue plate: two flaps of the row's size (Raven Deep, tile radius, the hairline split), each a bold Seagrass Grey count and the punch it counts, drawn as on the stub (`CrackPunch` at 0.55em, centred on the count). The row's tiles and the plate shrink together to fit the column, and the row keeps the full tile height so nothing below moves. The plate is decorative; the sentence under it says the clue in words and the tickets left, and turns Chalk on a refusal. Before a guess the row reads "CÓDIGO" (setting) or "PRUEBA". At the result the row flips to the code itself in the win accent, the plate goes, and the sentence names who cracked or held it.
- **Pass-the-phone curtain:** between two people on one device, once the code is set, the arena is covered by a Raven Deep panel at the control radius (32px block padding, 16px inline, centred): a Chalk title at title size ("Turno de …"), one sentence of at most 32ch, and one primary action ("Listo, a descifrar"), which takes the keyboard's focus. The code is never on screen while it shows.
- **Phones:** the arena takes what the status row, the machine and the players leave (`max(11rem, 100dvh − 32.5rem)`, never less than a roll of three tickets), so the page does not scroll; a setter watching the rival guess has no machine and the roll takes its room (`max(16rem, 100dvh − 20rem)`). From 48rem landscape the roll is the arena and the side column holds the row, the machine, the actions and the players.
- **Settings and how to play:** the game's settings add the code length as a segmented choice (with an "Empezar con estas cifras" primary while a change waits). The shared ticket carries four rules drawn in the roll's own parts: three sunk flaps with their split, a stub with a hole, a stub with a V, and three flaps under Apricot ticks for the win. The library's preview draws a ticket and the machine's slots, the next one Apricot.

On every screen the score and the one primary action share a line (`.score-row` in `CrackPage`): the players at the left, Try (or the rematch) at the right, in the thumb's reach, instead of the bottom bar every other game's actions join on phones.

### Disc Drop Board

Disc Drop (`/drop`, four in a row) uses the shared game page and dresses the game as a hump yard: coaches let go at the top roll by gravity down their track to the last one, and four of a player's coaches in a line make a train. Never a blue frame of red and yellow counters.

- **Yard:** one Raven Lift platform (panel padding, panel radius, panel lift) as big as the arena allows (at most 40rem), about as tall as it is wide. Seven tracks side by side, each headed by its flap number (1–7, a track's width × 0.5 in type, the flap's hairline split); under them six punched places a track, round holes in the page's ground (the platform's surface left round each, 9% of a track); below, the buffers: a rail in the line colour closing the tracks, a short upright stop in the strong line at each end.
- **Tracks:** each track is one native button from its number to the buffers (a finger has the whole column), one in the tab order: arrows move along the tracks, Home and End jump to the first and last, 1–7 pick a track, Enter and Space drop. The focus ring is the Chalk ring round the whole track. Under a mouse or the keyboard's focus (never a tap's), the track's number is ringed in Chalk and a dashed Chalk ring shows where its coach would come to rest; Apricot never previews. A full track's number steps back to the disabled ink; a tap on it is refused in the sentence ("Esa vía está llena: elige otra."), never silently.
- **Coaches:** a disc in its player's ink (Verdigris for X, Sand for O), the X or O cut out of it in the page's ground. The last coach wears the family's 2px Chalk last-move ring. A coach dropped here falls down its track from the yard's top (clipped there), faster as it goes (a step's time per place), and bumps the buffers or the coach under it: a short rebound over the frame duration, as a coach coupling. Restored games show still; reduced motion shows each coach at once.
- **Win:** the train is struck through in Apricot (the shared strike line, overshooting its end coaches a little) and the platform gives the family's three win flashes; the other coaches step back to 55%. A draw (a full yard) only steps the yard back.
- **Departure row:** it says who plays, as Classic and Dots and Boxes: their symbol in their ink, the arrow and "JUEGA" ("PLAYS") in Apricot, seven tiles in every state and language (never an arrow to a track: in the family an arrow to a place says where one must play). The result reads "X GANA" in Apricot or "TABLAS" in plain flaps. The row shrinks to its column should a language need more tiles (`fit`). The last coach is shown by its Chalk ring on the yard and by the sentence, which keeps the railway: "Veterano suelta un vagón en la vía 5.", the win ("X forma un tren de cuatro.") or the draw ("Tablas: la playa está llena."); the opening fits one line ("Cuatro en línea forman un tren. Empieza X.").
- **Players:** the cards show each player's symbol in their ink (`marks="ink"`), as Dots and Boxes.
- **How to play:** the shared ticket with four rules drawn in the yard's own parts: a coach falling down a dotted Chalk trail into the bottom place, four coaches in a row on the buffers, three Sand coaches and a Verdigris one with a dashed ring where the block goes, and a diagonal train under an Apricot line. The library's preview draws the yard mid-game with X's diagonal train struck through.

### Stop Spell Board

Stop Spell (`/spell`, the word game where one hides a word and the other guesses it letter by letter) tells it as the family's railway: spell out the train's destination before it leaves. Never a gallows or a figure: a miss moves the departure clock on.

- **Departure board:** one Raven Lift panel (panel padding, radius and lift) at most 44rem wide. "DESTINO" in a caption over the word on flaps, one per letter (up to 14), sized so the word takes the panel's width (at most 4.5rem, a short word large), blank until found; a letter found flips in at every place it is, accent as written. The setter, against the computer and online, sees their own word with the letters not found yet in the disabled ink. Under it the departure clock, "SALE EN" and the minutes left in two score-size flaps with "min"; at the last minute the flaps and the unit turn Apricot, the warning. Then "FALLOS" and the letters missed, struck through (shape, not colour alone). From 30rem the clock sits at the right of the misses, under the word.
- **Setting the word:** the flaps fill as it is typed, the next place ringed in Apricot (the target); between two people on one device the Code Crack curtain ("Turno de …", "Listo, a deletrear") hands the phone over and the word never shows to the speller. While the word is picked elsewhere (the rival, the computer) the board shows one dashed rule where it will be, as tall as a word's flaps, its length not given away. The board keeps its final shape from the first frame: the clock (at the misses allowed) and the misses wait at 45% until the spelling begins, so nothing moves when it does.
- **Ticket office keyboard:** in the controls, the Code Crack machine's panel, the letters as on a phone (Q–P, A–Ñ in Spanish, Z–M), keys sharing each row's width (2.75rem at most, so ten fit a 320px phone). While setting, the keys type and Borrar closes the last row; while spelling, a key tries its letter and keeps how it went: found (raised fill and an underline) or missed (dimmed and struck through). Physical letters, Backspace and Enter work unless a field or dialog has the keyboard. The keyboard stays the whole game, disabled while the rival or the computer has the turn, so nothing below it moves when a turn changes hands; it goes at the end, for the rematch. The one primary action, "Fijar destino", shows while this device types the word, where every game keeps its actions.
- **Departure row:** as long as its words, no blank tiles: "DESTINO" while setting, "LETRA" before the first guess, then the letter and its answer as a word ("E SÍ", "X NO", never a count that could read as a player's symbol); the ending "A BORDO" or "SALIÓ" in Apricot. The sentence says the count and the minutes ("La R está 2 veces. Sale en 5 minutos.").
- **Words:** the computer picks at random from about 3000 everyday words per language, by its level's lengths; a list loads with the game, in the language played.
- **How to play:** the shared ticket with four rules drawn in flaps: blank flaps, two A found, the clock at 01 in Apricot, a word complete in Apricot. The library's preview draws the board half spelt and the clock at 03.

### Challenge Panel

The tactical challenge (`/challenge/:id`) is the game screen around a prepared position, never a separate look: the same masthead, departure row and board, with "Back to the game" (es "Volver a la partida", a quiet button with the close icon) in place of Settings, and the challenge panel in place of the score and the game's actions.

- **Picker:** a segmented choice, "Challenge" (es "Reto"), of Easy, Medium and Hard; a solved challenge reads "Easy ✓". Picking one navigates to its id.
- **Goal:** one body-size Chalk sentence: you play X and must send the opponent where any reply hands you the game.
- **Attempt line:** body size, Seagrass Grey behind a 3px Seagrass Dim left rule, reserving two lines so the panel never jumps. Going wrong (a move the opponent survives, or a missed finish) turns rule and text Chalk; solving turns the rule Apricot (`--color-win`) with Chalk semibold text. It is a polite live region; the departure row's status region still announces the moves.
- **Actions:** "Try again" (secondary) once a move is played; "Next challenge" (primary, the one Apricot action) once solved.
- **Entry points:** Settings → Game → "Tactical challenges" (a second press, "Go and leave this game", while a game is under way) and, while no game is under way, a Chalk underlined caption link at the foot of the how-to-play ticket's rules.

### How-to-play Ticket

The rules arrive as a departure ticket handed over before boarding: four lines, each beside a tiny board drawing, then the player boards the real game behind it. Never a step-by-step tour over the board.

- **Container:** a native modal `<dialog>` (the page behind is inert, focus returns where it was) over the real board, dimmed by a backdrop in the shade colour (Ink at 70%). The card is Raven Deep (`--color-surface-panel`) with twice the panel radius, Seagrass Grey text, 32px top padding, 16px bottom padding and side padding from `--ticket-pad`. When the viewport is short (max height: viewport minus 16px above and below) only its body scrolls: the tear line and the actions stay in view.
- **Notches and tear line:** both sides are cut by a half-circle notch (`--ticket-notch`, 0.65rem radius, drawn with a CSS mask that reads alpha only) at the tear line, `--ticket-tear` (4.8rem) above the card's bottom: the actions row and its padding. The tear line is a 2px dashed border in Raven Lift (`--color-surface-raised`) running the card's full width, notch to notch, above the actions.
- **Anatomy:** title (title size, weight 600, Chalk); one line of intro (caption size, 14px, line-height 1.35, Seagrass Grey); an ordered list of four rules in the order a newcomer needs them (winning a small board, how your cell picks the opponent's board, where you may play, winning the game), 16px apart, each a two-column row (the drawing at its own width, then the text in body size, Chalk), 16px gap (`--spacing-stack`), vertically centred, so single drawings sit right beside their text and only the second rule's text starts after its pair of boards and arrow; then a caption-size note that the flap row always says whose turn it is and where; then the actions row: a quiet "Skip" (es "Saltar") at the left and the Apricot primary "Play" (es "Jugar") at the right.
- **Mini-board drawing language:** each drawing is a 2.9rem SVG (30-unit box) of the board's own parts, never a new illustration style: a Raven Teal tile (`--color-surface`, rx 4) with a 1-unit outline and a 3×3 grid inset 5 units, both in the board's line colour (Seagrass Dim, `--color-line`). The departure is the board's forced state: a 2.4-unit Apricot outline (`--color-target`) and a bold Apricot number top left. The played cell is a 7.5-unit Chalk square (rx 1.4) carrying, centred in Raven Deep at 6.5 units so it reads at 1x, the same number as the board it sends to; an arrow (round-capped Seagrass Grey stroke, 0.7rem) leads from it to that forced board. A small board won is three round-capped Chalk crosses across its middle row, struck by a thin Chalk line at 60%. A game win is a round-capped 2.6-unit Apricot strike (`--color-win`) across the grid. The drawings are decorative (`aria-hidden`); the sentence carries the rule.
- **Colour:** the ticket's only Apricot is the departure in its drawings (as on the board), the win strike and the one primary action, all within the One Departure Rule. Everything else is Raven, Seagrass and Chalk.
- **Placement:** centred on the screen at every width (`Ticket`'s `centered`), with the downward ticket lift: under 35rem full width minus the 16px gutter, side padding 1.25rem so the rules keep their measure; from 35rem about 26rem wide, side padding 32px (`--spacing-stack-loose`). Other tickets (settings, chat, history, the account) stay bottom sheets on phones.
- **Motion:** one motion for every ticket in the app (how to play, chat, history, and on phones settings and the games menu), in `src/styles/ticket-motion.css` (`ticket-motion` on the dialog or popover): opening, the ticket rises 2rem and fades in over the zoom duration and easing (`--duration-zoom`, `--ease-zoom`); the backdrop fades in over the same duration with the out easing. Closing runs it back quicker, over the frame duration (`--duration-frame`), as every exit in the app; it stays drawn until then (`transition-behavior: allow-discrete`). The history's two tickets move as one, and the game's route comes back only once they have left. Under reduced motion it only fades; the player's reduced setting drops even that.
- **Focus and dismissal:** focus lands on the title (`tabindex="-1"`, no ring), so it is read first and no ring sits on a button nobody chose. Escape, Skip and Play all close it, and any close marks it seen.
- **First visit and entry point:** the game page opens it after its first render while the player's preferences say it has not been seen (`tutorialSeen`, persisted with the other preferences); after that only the settings sheet's "How to play" button reopens it.

### Split-Flap Tile (signature)

The atomic unit of the world. A tile 0.78em wide and 1.18em tall in Raven Deep with tile radius, a bold Seagrass character (or authored SVG glyph: arrow, X, O), and a hairline split across the middle. Accent tiles turn the character Apricot Flare. Changing character drops the top half then lands the bottom half (60ms per step, flap easing), cycling through the drum up to a few steps, staggered by position so words form left to right. Reduced motion swaps instantly. Used for the departure row, platform numbers, cells and score digits.

### Platform (signature)

A numbered mini board: a flap number (1–9) over a 3×3 grid of flap cells, on Raven Deep with panel radius, panel padding and the panel lift shadow, inside a 3px transparent border that carries its state.

- **Playable:** fill steps up to Raven Lift; hover outlines it in Seagrass Grey.
- **Not playable:** grid lines fade to Raven Lift; marks stay.
- **Forced:** 3px Apricot Flare outline and an Apricot number. Kept on the thumbnail even while open.
- **Free choice (opening included):** every playable platform gets a 3px Seagrass Dim outline.
- **Preview:** a hovered (140ms intent delay) or focused legal cell rings the destination platform's number tile in Chalk; the departure row stays still until the move is committed.
- **Closed:** Raven Deep, faded small marks, and a large round-capped X, O or draw mark drawn on over a halo; the winner's three boards turn their large marks Apricot.
- **Cells:** a 2px ring inset in the cell marks last move (Chalk), hover (Seagrass Grey) and focus (3px Chalk). Optional hint numbers appear on hover and focus.
- **Mini (thumbnail):** 1px padding, cell radius, 2px border, no head, no shadow; the current board outlined in Chalk.

### Strike Line

A round-capped Apricot line drawn on across three cells or three boards, with a line drop shadow; the game-winning line is thinner and starts after the board closes.

### Icons

Authored line icons on a 24px grid, 2px stroke, round caps and joins, 1.1em, in currentColor, always beside a text label.

### Brand Mark (signature)

The name as a departure board in miniature: a T that is a split-flap tile just landed, and a smaller 3 tile falling onto it. One source draws it and writes every asset (`scripts/build-icons.mjs`, `npm run icons` / `task icons`); edit the drawing there, never the outputs.

- **Full mark** (100-unit box, `public/icons/mark.svg`): the whole square is the T's flap tile in Raven Deep, its top half a step lighter (#172c2f), split by a hairline in Ink at 85% (0.8 units) that runs edge to edge and crosses the T's stem. The T is Apricot Flare, round caps (stroke 11, bar at a third down, stem ending near the bottom fifth, right of centre), on a halo in the tile colour (stroke 16) with the mark drop shadow, and a faint light (#ffc07a at 50%, stroke 3) along the top edge of the bar only. The 3 is Chalk, a single round-capped, round-joined stroke, on its own small two-tone tile (#1a3033, top half #22393c, radius 4.5 on 26×30) rotated −12°, top left, resting on the left end of the T's bar and casting its drop shadow on it. The tile's hairline crosses the 3's tile too (Ink at 85%). No other colour, no gradient beyond the two flap halves.
- **Small drawings** (16-unit grid, strokes on half pixels): both drop the 3 tile, the halo and the light and keep the rounded Raven Deep tile (radius 3.5 of 16). The T is Apricot (stroke 2.5, bar from 8.25 to 14.5 at 3.75, stem at 11.4 from 3.75 to 13); the 3 is Chalk alone (stroke 1.8 in its scaled space), about 78% of the T's height (scale 0.86) and tilted −10°. Each must read "3T" at its size.
  - **Small flat** (`public/favicon.svg`, which tabs render at 16 CSS px, and the 16px frame of `favicon.ico`): plain tile, no tone split, no hairline; at 16px the split blurs the 3.
  - **Small flap** (`public/icons/mark-small.svg`, the 32 and 48px frames of `favicon.ico`, the header lockup): the flap tile's two halves (Raven Deep, top half #172c2f) with the split hairline (Ink at 85%) running behind the T only (from x 8.4 to the right edge), never through the 3. Shown large (the social preview) the 3 cannot blur, so there the split runs edge to edge, the 3 drawn above it.
- **Size rule:** the full mark above 48px (the smallest shipped is the 180px apple-touch icon); at 48px and below the small flap drawing, except at 16px, where the small flat drawing is used. At 48px and below the full mark collapses into a cube that reads "³T". Where the mark stands for "3T" inside the title (header lockup, social preview) it is always the small flap drawing, at any size: there it is letters, and the full mark's small 3 would sit in superscript ("Super³T").
- **Platform variants:** "any" manifest icons (192, 512) and `mark.svg` keep the rounded tile (radius 22 of 100). Apple-touch (180, drawing at 0.9) and maskable icons (192, 512, drawing at 0.7) are full bleed and let the platform mask them; maskable content stays inside the central 80% safe circle. The edge-to-edge hairline keeps its full width at every scale. Manifest background and theme colour are Raven Teal.
- **Header lockup:** the heading reads "Super" (title size and weight, Chalk) followed by the small flap drawing (`icons/mark-small.svg`) at 1.6em, 0.3em after the word, centred on the text line. The mark is the "3T" of the name: there is no "3T" text, the image carries alt "3T", and the heading's accessible name is "Super 3T".
- **Brand flaps (TIP/TAP/TOE):** when a board is won, two split-flap tiles unfold right after the mark's T as two more tiles of the mark's board, as tall as the mark (flap font size 1.6em ÷ 1.18, since a tile is 1.18em tall), 0.06em apart, in the mark's two halves (`--flap-bg`: Raven Teal over Raven Deep, half and half) with its corner radius (`--flap-radius`: 3.5 of 16 at the mark's 1.6em, 0.258em at the flaps' size), a split in the shade colour and Chalk letters, like the mark's 3. `--flap-radius` is a SplitFlap component token like `--flap-bg`, defaulting to the tile radius. They spell TIP, TAP, TOE, turn blank and fold away; at rest they are folded (zero width, transparent) but stay in place so they flip from blank.
- **Social preview** (`public/og.png`, 1200×630), language-neutral and centred: on the page ground (Raven Teal with the soft Raven Lift wash, upper left), the title set exactly as the header sets it: "Super" (600, 150px, Chalk) followed by the small flap drawing at 1.6em (240px) as its "3T" (its split edge to edge at this size), 0.3em after the word, with a soft Ink drop shadow, so the 3 fills the word's cap height and the T drops below the baseline; 44px below, a centred row of one tile per game (at most 204px square, 32px apart, Raven Deep, 18px radius, a soft Ink shadow) holding the game's drawing from the game library in its square framing, taken from the production build with every colour resolved (`npm run build`, then `npm run icons`), so the row grows with the family. No words under the title, normal tracking. `og:image:alt` names the games ("Super 3T: Super 3T, Clásico, Cajas y Ship Sink").
- **Static metadata copy:** the manifest description and the page `description` / `og:description` meta stay in Spanish, the default language. They are static texts the app cannot translate at runtime, so they are the documented exception to user-facing copy living only in the app's message catalogue.
- **Depth:** the halo, the drop shadows and the bar's light belong to the mark only; they are not a licence for glows or highlights on components (see the No Glow Rule).

## Do's and Don'ts

### Do:

- **Do** keep Apricot Flare to the departure, the single primary action and a win (about 10% of the screen at most).
- **Do** give the forced target a shape cue (3px outline and accent number tile) besides its colour.
- **Do** render every changing word or number as a row of split-flap tiles with tabular figures.
- **Do** draw X and O as round-capped SVG strokes in the same colour, distinguished by shape.
- **Do** use role tokens only in components; add a design as a theme file that overrides roles.
- **Do** keep the sentence under the departure row at a fixed three-line height so previews and refusals never move the board.
- **Do** provide an instant equivalent for every animation and honour the player's motion setting over the system one.
- **Do** use the full brand mark above 48px, the small flap drawing at 48px and below and the small flat drawing at 16px, regenerating every asset from `scripts/build-icons.mjs`.
- **Do** draw any rule or help illustration in the board's own language: a Raven Teal tile with a Seagrass Dim grid, the departure as the forced board's Apricot outline and number, the played cell in Chalk, a win as an Apricot strike.
- **Do** draw Disc Drop's coaches as discs in the players' inks with the X or O cut out of them, and keep the track's number and the dashed ring as its only preview.
- **Do** keep Sand (`--color-hit`) to hits in Ship Sink: the cross, hit coaches, sunk trains' pips and the outcome word.
- **Do** show where a ship may not be (the no-touch water) as the soft hatch, a zone, and every shot as a mark (dot, cross).
- **Do** draw Code Crack's clue as cuts filled with the ground, the same size on one line: a round hole ringed in Chalk for a seat, a V ringed in Seagrass Grey for a coach, with the count beside them.
- **Do** set small flaps inside a panel on the sunk surface (`--color-surface-sunk`), never a new hex, and keep every ticket's stub one width per code length so the tear lines align down the roll.

### Don't:

- **Don't** add glows, gradients or shadows to components beyond the panel lift, the how-to-play ticket's lift and the drop shadows under drawn marks and lines.
- **Don't** tilt, stack or tape anything outside the launcher's games: the hall's counter is its one exception to the flat, straight world.
- **Don't** use Apricot Flare for focus, hover, the last move or the preview; those are Chalk or Seagrass.
- **Don't** colour X and O differently.
- **Don't** put information in the backdrop wash or torn strips; they vanish in the high-contrast design.
- **Don't** move a dashed or accent outline from platform to platform while hovering; the preview lives on the destination's number tile.
- **Don't** introduce a second typeface, raw hex values or Tailwind default palette, size or radius utilities in app code.
- **Don't** show the brand mark in the app more than once per screen or anywhere but the header lockup; its Apricot T is one of the One Departure Rule's two exceptions (the other, the chat's unread dot).
- **Don't** use the hatch for a shot, or water dots for the no-touch water; and don't spend Sand on the aim or a win, nor Apricot on a hit.
- **Don't** tell a seat from a coach with colour alone, coloured pegs or unicode glyphs (●, ○, ✓); the hole and the V are the difference.
- **Don't** spend Apricot on Code Crack beyond the machine's next slot, the one primary action and a win (the cracking ticket's digits, the code in the result row); filled slots, keys, punches and counts stay Chalk and Seagrass.
