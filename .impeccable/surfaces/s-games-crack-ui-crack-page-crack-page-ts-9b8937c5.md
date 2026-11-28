---
version: 1
slug: "s-games-crack-ui-crack-page-crack-page-ts-9b8937c5"
primary_target: "src/app/features/games/crack/ui/crack-page/crack-page.ts"
related_targets: []
---

# Code Crack game screen

Scope: the playable Code Crack route (`crack`, shown as "Code Crack", mark CC): setting a code and
guessing it, between two people on one device, against the computer (three levels) and online.
Visitor mode: experience. The game is playable from the first viewport.

Audience and job: a newcomer must see at once what each guess learnt (ASIENTO: a digit in its
seat; VAGÓN: on the train, in another seat) and how many tickets are left; a returning player reads
the whole roll at a glance to deduce the next guess.

Rules v1 (user decisions, 2026-11-28): codes of 3, 4 or 5 distinct digits (variant, 4 by default);
one player sets the code, the other guesses it with 8, 10 or 12 tickets; cracking it wins for the
breaker, running out wins for the setter; no draws; a rematch swaps the roles. On one device the
setter types the code behind a pass-the-phone curtain, then the breaker plays.

## Direction contract

THESIS: every guess is a train ticket the conductor punches: a round hole per ASIENTO, an edge
notch per VAGÓN, stacked as a roll under the departure row. It refuses the category default of
coloured pegs beside a grid of rows.

OWN-WORLD: Raven Teal ground with its wash; tickets are Raven Deep strips with half-round side
cut-outs and a dashed tear line before the stub; digits on small Raven Deepest flaps; punches cut
through to the ground (seat: a round hole ringed in Chalk; coach: a V notch ringed in Seagrass),
the count beside them in Seagrass Dim. The ticket machine is a Raven Deep panel with the blank
ticket's slots (the next one Apricot, the rest dashed Dim) and a 0–9 keypad of outlined keys.
Barlow Semi Condensed, tabular flaps.

STORY: the player reads "5018 · 1 ASIENTO 2 VAGONES" on the flaps, sees the roll of earlier
tickets, keys four digits into the machine, presses "Probar", and watches the ticket print onto the
roll and get punched; the last ticket left says so; cracking the code flips the row to the code.

FIRST VIEWPORT: masthead; the flap row with the last guess and its punches, one sentence under it
(tickets left); the roll of tickets, newest on top, filling the middle and fading at its foot; in
the thumb zone the machine: "BILLETE 04 / 10", the blank ticket's slots, the keypad, "Borrar" and
the one primary action "Probar"; the score under it. From 48rem landscape: the roll on one side,
flap row, machine and score in the side column.

SIGNATURE INTERACTION: keys (or typing digits, Backspace and Enter) fill the blank ticket's slots,
the Apricot slot moving to the next; a digit already on the ticket is disabled; "Probar" prints the
ticket onto the roll, its punches appearing after the flaps settle. Motion grammar: the system's
flaps (180–280 ms, staggered), the ticket slides in from the machine; reduced motion swaps
instantly.

FORM: ticket roll, position 3 on the grounded list (dealt as THE ROLL). seed:a249a6776cc5f9bc

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- With 12 tickets (five digits) the roll must compact without losing the punches.
- The setter's screen while the rival guesses: their code on a stub, the same roll read-only.
