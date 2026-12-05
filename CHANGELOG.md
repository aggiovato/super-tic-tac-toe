# Changelog

Notable changes to Super 3T, newest first. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow
[Semantic Versioning](https://semver.org/). `task release:*` turns the Unreleased heading into the
new version and date.

## [Unreleased]

### Added

- Stop Spell, the word guessing game as a railway: spell out the train's destination letter by
  letter before it leaves, each miss moving the departure clock a minute on. Against the computer,
  which picks a word at random from about three thousand in your language by its level, between
  two on one device (the word typed behind a curtain) or online, each setting the other's word.

### Fixed

- Code Crack's pass-the-phone curtain puts the keyboard's focus on its button, as it meant to.

## [0.12.1] - 2026-12-05

### Fixed

- A finished online game always reaches the accounts' history: a result the database could not
  take (away for a moment, or its answer lost) waits in the room and is written again later, once
  only, even if the room has since expired or been closed.
- On a phone turned on its side the board is whole and stays in place, the side column scrolling
  beside it when it is taller; on a short phone held upright (320×568), Classic, Dots and Boxes and
  Disc Drop fit without scrolling.

### Changed

- The API in one shape for every part: each layer a folder entered through its index, what each may
  import checked by the lint, one composition root that reads the Worker's bindings and builds the
  services, the accounts split into getting in and the profile, and errors logged as structured
  events that an alert can watch.
- The app starts with only the language it opens in and fetches the other when you switch, so it
  loads lighter (the initial download about 37 kB smaller).

## [0.12.0] - 2026-12-05

### Added

- Disc Drop, four in a row as a railway yard: drop a coach down one of seven tracks, where it rolls
  to the last one and bumps the buffers, and make a train of four across, down or diagonal before
  your rival. Two people on one device, the computer at three levels or online; the coach in each
  player's ink with its X or O cut out, the keyboard picking a track by its number. It joins the
  catalogue as its sixth game.

### Changed

- The catalogue goes back to the launcher with the launcher's own arrow, mirrored (at the left
  edge, at the top on phones), instead of a back link; between the two the ground holds still and
  only the pages slide, side by side, as on a carousel.

## [0.11.0] - 2026-12-04

### Added

- The games' catalogue: every game on its own page, as equal tickets with the game's scene and
  platform, how it is played (the computer, two here, online), about how long it lasts, how hard
  it is to learn and your record against the computer. A floating arrow on the launcher leads to
  it, the page sliding in like a carousel (sideways on wide screens, from below on phones); on a
  phone, pulling up past the launcher's end goes there too, and pulling down at the catalogue's top
  comes back. The launcher keeps its five tickets.

## [0.10.2] - 2026-12-02

### Changed

- On phones, an online room speaks from a bar docked at the bottom, between the games' button and
  the chat's, instead of a panel under the score that needed a scroll: the rival's dot, one short
  line and at most one action (share the invitation, go back in, try again, or play here instead of
  a room that is gone). While the rival has not come, the chat's button steps aside; a blink of the
  network no longer makes it flicker.
- In Settings, each of the computer's levels fits on one line with its face, name and bars; under
  the mouse, a card shows the face large and how that level plays.

### Removed

- The winner's face beside the departure board: the board and its sentence already say who won.

### Fixed

- A room that cannot be played any more (one made before Super 3T's rename) no longer stays stuck
  in "Your rooms": it leaves the list by itself, its creator can still delete it, and a room the
  server cannot be asked about, or that failed to close, can always be removed from the list.
- Ship Sink no longer showed the computer's face when the player had won.

## [0.10.1] - 2026-12-02

### Added

- Your rooms: the masthead's "Room" button and the launcher's ticket ("Your rooms (2)") lead to a
  screen with every room this device holds a seat in, each with its game, how it stands (waiting
  for your rival, or against whom with the score), whose it is and when it was last used. Enter one
  (its seat taken back without asking), copy its invitation while the rival has not come, leave a
  room you were invited to, or delete one you made, which closes it for both players.

### Fixed

- Focus mode glides in and out without jumps: the board and the score move to their place while
  the masthead fades, and the browser's full screen settles first.
- On phones the winner's face no longer takes room beside the departure board.
- The account's card no longer opens by itself after leaving focus on a phone.
- A room closed while a player was away now says it expired instead of reconnecting forever.
- What a room needs (the invitation link, a problem, a room left) shows in the game's page on
  phones too, instead of a panel over the board.

## [0.10.0] - 2026-12-02

### Added

- A launcher: every start lands on a home screen instead of the last game. The name greets once by
  spelling TIP, TAP, TOE; a ticket offers the next trip (continue the last game, with who plays, the
  score and whether it is going on, or play Super 3T the first time) and, beside it, the way back to
  the latest room this device holds a seat in; below, every game as a tilted ticket on the hall's counter, numbered as a platform, over two
  tapes that run the announcements, and the other language at the top. A link into a game or a room still opens it directly.
- Accounts: create one with an alias and an email, and the device saves a passkey (fingerprint,
  face or PIN); sign in with it, or with a link sent by email where there is none. The launcher
  offers it to a guest and shows the alias once signed in; `/account` is the season pass, with the
  alias in flaps, the month it joined and the email's state, where the alias changes, the session
  ends and the account is deleted.
- Online, a player who joined signed in is named by their alias instead of "Rival", on the
  cards, in sentences and in the room's panel; each game they finish there is kept as a verified
  result of their account.
- An account wears an avatar: the neutral one until another of the station's travellers is chosen
  from a gallery on the season pass, whose photo it is. The launcher keeps the account in its head,
  avatar and alias (a guest's: "Entrar"), in sight without scrolling.
- The season pass shows the season: totals in flaps (played, won, online), each game's figures
  and the latest games with each rival's face (an account's avatar, the computer at its level, a
  guest). Games played signed in go to the account by themselves; those played here before, as a
  guest, can be imported, marked as from a device.
- Focus mode in every game: the game alone, the rest of the page put away, in the browser's full
  screen where it has one.
- The account in every game's masthead, and a card under the mouse on it with the season and that
  game's figures; the computer's faces carry one too, with how it plays and your record against it.
- Faces for who plays without an account: the station's automaton at each level (in Settings and
  the history) and two faceless travellers; the winner's face beside the departure board.

### Changed

- In a game, the name in the masthead leads back to the launcher.
- A new player plays every game against the computer at Veterano (the middle level).
- Code Crack against the computer: it always sets the code and the person cracks it, with
  guesses by level (3 digits: 5, 6, 7; 4: 7, 8, 9; 5: 9, 10, 11). Between two people, as before.
- The computer takes a person's time to move: a beat in Super 3T and the classic game, longer in
  Boxes, Ship Sink and Code Crack.
- The "Playing" tag is stamped, tilted, over the corner of the game's card and the next trip.
- How to play opens in the middle of the screen on phones too.
- Code Crack: Try sits on the score's line, in the thumb's reach.
- On phones the backdrop's paper strip no longer jumps when the browser's toolbar hides on scroll.

## [0.9.0] - 2026-11-29

### Added

- Code Crack, a fifth game: bulls and cows as a train's code. One player sets a code of 3, 4 or 5
  different digits, the other cracks it with a few tickets, each punched with a round hole per digit
  in its seat (ASIENTO) and a V per digit on the train elsewhere (VAGÓN). Two people on one
  phone (the code typed behind a pass-the-phone curtain), against the computer at three levels, or
  online, where the room never sends the breaker the code until the end. Against the first level
  each digit of a ticket is marked (in its seat, elsewhere, or off the train) and a ticket can be
  taken back with Undo.
- Ship Sink: ships can be dragged into place with a finger or the mouse; a ship dropped or turned where it does not fit settles in the nearest room.

### Changed

- Ship Sink on phones: the waters keep their size when the battle starts, and Fire sits right under the board; the rematch stays with every game's actions.
- Every ticket (how to play, chat, history, settings and games on phones) opens and closes with the same motion.
- The floating games and chat buttons show a larger icon.

## [0.8.3] - 2026-11-28

### Changed

- The link preview shows a drawing of every game instead of "Ultimate Tic Tac Toe", and the page's description names the four games.
- Super 3T's address is `/super3t` (was `/super-3t`), and the app keeps its games, preferences and language under new names (`super3t`): what was saved before starts over.

### Removed

- The old `super-3t.aggiovato.workers.dev` address: the app answers only on https://super3t.aggiovato.dev.

### Fixed

- Ship Sink's Fire and "Otra partida" sit where every game keeps its actions: at the right of the bottom bar on phones, at the right of the side column on wide screens.

## [0.8.2] - 2026-11-28

### Changed

- On phones the games open from a floating button at the bottom left (the chat's twin, which takes
  the bottom right online), and their ticket grows out of it. The board now sits right under the
  departure row with the players just below it, and small phones no longer scroll in Super 3T.
- The button after a game reads "Otra partida" (not "Revancha", the loser's word) and sits at the
  right in every game.
- A closed box in Cajas is a hatch in its player's ink instead of a dark tile.
- On phones every game ends in the same bottom bar (a round games button with a controller icon at the left, Undo and
  "Otra partida" at the right), the player cards use one figure size, and pages fit the screen without scrolling
  down to about 745px tall, even with the phone's text enlarged.
- Shorter texts everywhere, in both languages ("Máquina" instead of "Contra la máquina").
- Classic and Cajas no longer repeat whose turn it is in the sentence: the departure row and the
  turn tag already say it.
- The app moves to its own domain, https://super3t.aggiovato.dev (pre at https://super3t-pre.aggiovato.dev).

## [0.8.1] - 2026-11-28

### Changed

- The players read the same in every game: one card each with the game's own mark, their name
  ("Tú" against the computer), the game's live figure where it has one (the boxes in Cajas, in each
  player's ink) and the series. Cajas no longer shows draws, which it cannot have, and Ship Sink
  names each fleet after its player instead of showing X and O. The turn tag no longer looks
  struck out.
- A routine save no longer shows "Saved": the save notice appears only when a save fails.
- One spark and one win flash for the whole family: a Dots box closing crackles as a Super 3T board does, and every game's win flash starts a frame after the winning move draws (light off in high contrast).
- Ship Sink: a ship just sunk crackles, and winning flashes the sunk fleet with its crosses in Apricot, whoever won.
- Dots: the winning figure's sides turn Apricot with its marks.
- A draw is no longer shown in Apricot, and Ship Sink's hit and sunk flaps use the hit colour.

## [0.8.0] - 2026-11-25

### Added

- A chat in online rooms: write to your rival without leaving the game. A button with a dot shows
  messages waiting unread, a new one is glimpsed over it for a few seconds, and the conversation
  opens as a tall ticket (the whole screen on phones). Messages written while the connection is
  lost go once it comes back; the room keeps the talk for its lifetime, and each device remembers
  what it has read.

## [0.7.0] - 2026-11-24

### Added

- Ship Sink, a fourth game: sink the rival fleet (10×10, ships of 5, 4, 3, 3 and 2 cells that never
  touch; a hit fires again) against the computer at three levels. Your fleet arrives placed at
  random: move, turn or shuffle it and confirm. Aim with a tap or the arrows, fire with a second tap,
  Enter or Fire; the departure row announces each shot ("F4 HIT"), the rival's fleet waits on the
  quay as trains whose coaches flip when a ship sinks, and your own fleet shows its damage beside a
  thumbnail of your waters. The computer only ever sees what a player would see.
- Ship Sink online: invite someone from Settings. Both place their fleets at once; the server sends
  each player only what they may see (their own fleet, and the rival's ships once sunk), and a
  shot shows as on its way until the server answers.

### Changed

- A game that hides information has no undo and is not offered to two people on one device.
- Every game tags the score of the player to move: "Tu turno" or "Su turno" against the computer or
  online, "Juega" between two people.
- Online, the room moves to a "Sala" button in the masthead with a presence dot; the panel under the
  score shows only while something needs saying (the link to invite, a lost connection, the rival
  gone).
- Score entries are centred in their columns.
- On upright phones every board takes the full width (the page scrolls a little on short phones
  rather than shrinking it), buttons are more compact, and Undo is offered only against the
  computer at its first level.

## [0.6.0] - 2026-11-24

### Changed

- A game's history opens as a departure ticket over the game, which stays as it was: the totals
  against the computer turn on split-flaps, each level shows its share of wins, draws and losses
  and its latest form, and the latest games come with their results on flaps and a chart of how
  long they lasted. Wide screens show results and latest games as two tickets side by side; phones,
  one ticket with two tabs. Opened from an online room, the history no longer leaves the room.
- Settings have three tabs: Game (the game's own settings and a new series), Players (who you play
  against — the computer and its level, two people on this device, or an online room — and the
  names) and App. Choosing an online room offers its invitation; the room opens only from it.
- A classic game ends as a Super 3T board closes: after the winning line, the winner's large mark
  draws on in the win colour and the board flashes three times, as Super 3T's winning boards do; a
  draw shows the large `=`. All three games now share one win flash.
- In Dots and Boxes, closing a box replays the mover's score on the flaps from blank, in their own
  ink.
- The computer opponents are named by rank: Novato, Veterano and Maestro (Rookie, Veteran and
  Master in English).

### Fixed

- The English copy no longer calls the opponent "ComputerPlayer".
- A link to a game's history no longer opens the first-visit how-to-play over it.
- On wide screens the games aside folds and unfolds smoothly instead of jumping, and the
  how-to-play and history tickets close by lowering and fading with their veil instead of
  vanishing.

## [0.5.0] - 2026-11-23

### Added

- Online play by invitation, in all three games: Settings creates a private room and its link, the
  other player opens it on their own device, and both see every move as it happens. The game shows
  whether the connection and the rival are there, comes back by itself after a lost connection, and
  keeps the score of the room's games, with a rematch that swaps symbols. Rooms are deleted after
  a week without play. Online play needs Cloudflare: the backup host serves the app without it.

### Changed

- On phones, Settings and the game library open as departure tickets, like the how-to-play
  ticket.
- The history names the winner of a game between two people as they were called when it was played.
  Games saved by earlier versions are read as before.

### Fixed

- Moving between a game and its history no longer stretches or shrinks the page while it fades: the
  history no longer appears oversized for an instant. A game also comes back with its moves already
  on the board, the games library stays still between games, and the first visit to another game no
  longer waits for its code.
- Leaving an online room now closes its connection, so the rival sees you go; coming back to it
  with the back button or the link asks first ("Back to the room") instead of reconnecting
  silently, and "Leave the room" no longer stays behind the back button.
- The online panel shows both players' presence by shape (a filled dot, a ring, a dashed ring)
  instead of an orange dot that read as a warning, and no longer leaves empty rows on phones.
- Returning to Super 3T from its history no longer flashes TIP·TAP·TOE in the title.
- The history of Dots and Boxes shows 3×3 games in a single table, whether they were played on the
  default board or chose 3×3 in the settings.

## [0.4.0] - 2026-11-22

### Changed

- The app is served from Cloudflare instead of Netlify, with the same caching and security headers
  and the same offline support.

### Added

- The app works offline: after the first visit every game, level and page opens and plays with no
  connection, and the app can be installed.
- When a new version is ready the game offers it under the controls, and switching waits until the
  game is saved, so an update never loses a move.

### Fixed

- Dots and Boxes: the lines on the board's edge take a tap at once on phones, also when the finger
  lands just outside the dots.

## [0.3.1] - 2026-11-22

### Fixed

- The end-to-end tests wait for a game to be saved and for the opponent's reply instead of racing
  them, so a slower machine no longer fails the release pipeline.

## [0.3.0] - 2026-11-22

### Added

- Dots and Boxes, the third game, at `/dots`: draw lines between dots, close a box to keep it and
  play again, the most boxes win. 3×3 or 5×5 boxes, two people or the computer at three levels (the
  advanced one solves the endgame exactly), each player's lines and boxes in their own ink, its own
  how-to-play and history, saved like the other games.
- Classic tic tac toe at `/classic`, for two people or against the computer at three levels (the
  advanced one never loses). The app opens on the last game played; Super 3T now lives at
  `/super-3t` (old links redirect).
- A library of games to switch between them: beside the board on wide screens and behind a Games
  button on phones and tablets, with Super 3T as the main game on top, a drawn preview of each game
  and the one being played marked. Settings keep only the game's own options and the app's.
- The computer opponent is named after its level, a train from slowest to fastest (Cercanías,
  Regional, Expreso), with level bars beside its name in the score and the level choice, so the
  level is always in sight.
- Games are saved on this device after every move and resume where they were after a reload or a
  return, also on the opponent's turn. A finished game counts once, however often it is reopened.
  A line under the actions says "Saved", or what went wrong with a way to try again.
- History for each game: results against the computer by level, games for two people and the
  latest finished games, from a History button beside Settings.
- Tactical challenges: three prepared positions (easy, medium, hard) where you play X and must
  send the opponent to a board where any reply hands you the game, then close it. A wrong move
  names the reply that would save the opponent; Try again restarts the position. Each challenge is
  marked solved once. Reach them from Settings (Game) or from the how-to-play ticket.
- How to play: on the first visit a departure ticket explains the game in four rules (winning a
  small board, how your cell picks your opponent's board, where you may play, winning the game),
  each beside a small board drawing, over the real game. Play, Skip or Escape closes it for good;
  Settings reopens it. On short screens only the rules scroll.
- Settings in two tabs, Game and App. The title and tabs stay put while the section scrolls, and
  a fade at its foot shows when there is more below. Short choices (mode, level, language, motion,
  design) sit side by side on one segmented track.
- On phones the settings sheet has a grip and closes when dragged down; a short drag springs back.
- The settings sheet slides in and out: from the right on wide screens, from the bottom on phones.
- Thin scrollbars in the app's colours.

### Changed

- Leaving a game for the challenges or another game no longer asks first: nothing is lost.
- Settings no longer switch games; the game library does.
- Super 3T's board stops growing at 42rem on large screens and sits centred in its space.
- Moving between pages (a game, its history, a challenge) fades and rises instead of cutting.
- On small phones the header buttons show only their icons, so the title's flaps have room.
- Undo against the computer always goes back to your turn, even after it played several times in a
  row.

### Fixed

- Tapping or clicking a player name field now lets you type at once.

## [0.2.0] - 2026-11-20

### Added

- Play against the computer: choose the game mode and the opponent's level in the settings; both
  are remembered between visits. You play X in the first game and symbols swap on every rematch.
  - Beginner: wins a board or the game when one move does it, otherwise plays a weighted random move.
  - Intermediate: never hands you the game while it has a safe move, and weighs board wins, blocks
    and the board its move sends you to.
  - Advanced: looks several moves ahead (alpha-beta search with iterative deepening) within 600 ms
    and plays a settled endgame at once.
- The opponent thinks in a Web Worker, so the board stays responsive. It waits at least 450 ms so
  your own move lands first. While it thinks the board takes no moves. Undo takes back its reply
  and your move together.
- The Super 3T mark: a T on a split-flap tile with a smaller tilted 3. The title in the header reads
  "Super" followed by the mark.
- Favicons (SVG, and ICO at 16, 32 and 48 px), app icons for iOS and Android (including maskable)
  and a web app manifest, so the game can be installed.
- A social preview image with Open Graph and Twitter metadata for shared links.
- Winning a board unfolds two flap tiles after the mark's T, spelling TIP, TAP and TOE.
- A board that closes flickers and shakes briefly. The three boards that win the game flash three
  times. With reduced motion neither plays.

### Changed

- The app is called Super 3T.
- Every board's 3×3 grid is square, on the whole board and on an open board.
- On narrow screens, board movements no longer overlap: the open board settles into its slot,
  then the forced board opens from its own. They are slower and smoother.
- A closed board draws its large mark and strike line once, instead of every time the view
  switches.
- Changing the game mode or level while a game or a score is under way asks for a second press.

### Fixed

- On short phones the board no longer runs under the score; the page scrolls instead.
- On scaled screens, a stray line no longer shows at the edge of the right-hand boards.
- The game's winning line passes beneath all three large marks again.

### Development

- The page, board and settings are split into smaller components.
- The opponent lives in a pure TypeScript `@ai` block, tested in Node. It has tactical positions,
  generated games, deterministic work budgets and seeded batches between levels. Coverage of 95 %
  or more now applies to the engine and the opponent alike.
- Commits run a pre-commit hook (ESLint, Prettier and the token check on staged files) and a
  commit-msg hook (Conventional Commits, header only).
- ESLint size limits: 500 lines per file, 80 per function, complexity 15.
- `task e2e:ui` and `task e2e:headed` play the e2e flows where you can watch them, with
  `SLOW_MO` and `E2E_MOTION=full`. `task icons` redraws every icon from one script.

## [0.1.0] - 2026-11-19

First production release: Ultimate Tic Tac Toe for two people on one device.

### Added

- Rules engine (rules version 1): legality, local and global resolution, forced and free targets,
  and replay of a game from its moves.
- Game screen told as a split-flap departure board. The flap row announces who moves and the
  board they must play. Boards are numbered 1 to 9, closing marks and winning lines are drawn
  on, and the score counts a series.
- Narrow screens open one board at a time. You can play by keyboard, undo, have a rematch, and set
  player names, language (Spanish and English), motion, hints and a high-contrast design.
- Continuous integration with deploys to Netlify: a preview for every pull request and production
  for every version tag.

[Unreleased]: https://github.com/aggiovato/super3t/compare/v0.12.1...HEAD
[0.12.1]: https://github.com/aggiovato/super3t/compare/v0.12.0...v0.12.1
[0.12.0]: https://github.com/aggiovato/super3t/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/aggiovato/super3t/compare/v0.10.2...v0.11.0
[0.10.2]: https://github.com/aggiovato/super3t/compare/v0.10.1...v0.10.2
[0.10.1]: https://github.com/aggiovato/super3t/compare/v0.10.0...v0.10.1
[0.10.0]: https://github.com/aggiovato/super3t/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/aggiovato/super3t/compare/v0.8.3...v0.9.0
[0.8.3]: https://github.com/aggiovato/super3t/compare/v0.8.2...v0.8.3
[0.8.2]: https://github.com/aggiovato/super3t/compare/v0.8.1...v0.8.2
[0.8.1]: https://github.com/aggiovato/super3t/compare/v0.8.0...v0.8.1
[0.8.0]: https://github.com/aggiovato/super3t/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/aggiovato/super3t/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/aggiovato/super3t/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/aggiovato/super3t/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/aggiovato/super3t/compare/v0.3.1...v0.4.0
[0.3.1]: https://github.com/aggiovato/super3t/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/aggiovato/super3t/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/aggiovato/super3t/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/aggiovato/super3t/releases/tag/v0.1.0
