# Monopoly — progress

## START HERE
2027-01-01 (v1.20): shared kits updated (`online.js` e980ca45, profile 2.5.2, fx 1.0.4). In `js/app.js`: a room the kit still remembers is kept after a reload without internet (`kitRoom()`); the phone's Back while still asking a host stops asking, with no message (`netJoining`, `netStop()`). Checked with two headless WebKit phones on the Firebase emulator: join and leave, reload without internet, host reload right after a friend's move. Not on a real iPhone.
2026-12-30 (build 27): profile kit 2.4.2 + shared `online.js` a77165e1 (a winner who leaves a finished online game keeps their name), files swapped only (games between friends aren't wired here, so that part stays off).
2026-12-30 (v1.16, build 25, new-user test): the phone's Back closes the rules and My stats instead of leaving the site (`openRules` takes over an open sheet's history entry or adds its own, `rulesStep`; My stats: profile kit 2.3.0). Laptop seat lines: "medium · 3 lots" goes under the name when the line is full (it was cut). Test: `node tests/back-ui.mjs`.
2026-12-14 (v1.15, pwa 22): **game log + challenge games** (profile kit 2.0, copied unchanged). `logSync()` in `js/app.js` runs on every `render()`; names and per-game numbers are `LOG`/`details`/`track` in `js/profile-mono.js` (rent comes from the log lines). A challenge game has no Undo, Hint, "Worth about", trade check, income/danger numbers or coach remarks. Pass-and-play is logged but never a challenge. Online games are now logged (not rated); not checked on live Firebase. Test: `node tests/challenge-ui.mjs <url> <outDir>`.
Read order: this file → `CLAUDE.md` → `docs/rules-check.md` → `docs/ideas.md` → `chat.md`.
Last updated: 2026-11-27 (v1.14 fit pass: crowded tables fit at 320-1440, see Status). Before that 2026-10-28 (v1.11 wave 3: house rules Pass Go before buying, Build in any order, Free Parking $500 seed, a one-line note under every rule, pot printed on the Free Parking corner, Videos tab in the rules sheet. v1.10 follow-up: Medium now beats Easy one-on-one 71% (was 45%), Hard still beats Medium 67%; leaving any game vs computers mid-way = a loss in My stats; Buy/Auction buttons fit on 320 px and phone-on-its-side. v1.9 improve pass: opens on Play; Hard beats Medium 68% one-on-one; guided first game + rules sheet; My stats, achievements, Daily game; Undo vs computer; end-of-game replay; Starting cash + No rent in jail options; home-screen install + offline; pieces hop, houses drop, laptop board tilts, paper grain. v1.8 visibility pass: phone board camera + mini-map, upright phone names, laptop board full height; v1.7 edge pass: weird scenarios + table-look review fixes; v1.6 real-table look; v1.5 sounds, celebrations + animations; v1.4 visual pass; v1.3: computers trade to finish sets; v1.2 online rooms, ideas 9-11, QA fixes).

## Goal right now
A finished Monopoly site in Tim's game-site style: exact landing odds (heatmap), a real-table money companion, a trade evaluator, and full rules-exact games against measured computers, with online seats once the shared module exists.

## Status
| Part | State |
|---|---|
| Landing odds (Markov chain, both jail strategies) | done, tested vs published results + 3M-throw sim |
| Odds tab: heatmap (landing %, rent/turn, payback), rent ladder, set ranking | done |
| Table tab: players, owners, houses, cash, danger ahead, income, best next house | done |
| Trade tab: evaluator with fairness meter | done |
| Play tab: full game, auctions, jail, debts, bankruptcy, trades, variants, hint + coach | done |
| Computer strength measured | see "Measured strength" below |
| Online rooms (create / join by code, computers fill seats, reload resumes, leaver becomes a computer) | done, two-browser test against the real free Firebase project 2026-10-20 |
| Ideas 9-11: From-here odds, worth-to-you on buy/auction, net-worth chart at game over | done |
| QA pass (fresh agent, 2026-10-19) | all 9 findings fixed in v1.2 |
| Visual pass (v1.4, 2026-10-20) | done: phone lots show prices, owner tint, bigger houses/tokens, gliding tokens, bigger laptop centre |
| Sounds + celebrations + animations (v1.5, 2026-10-20) | done: shared `js/fx.js` (byte copy of `_fx/fx.js`) + game-local `js/fx-game.js`; Settings > Sound & effects; `tests/fx.test.js` |
| Real-table look (v1.6, 2026-10-20) | done: wood table, board printed like the real one (names, glyphs, diagonal corners, upside-down far rows), pewter tokens, real decks on the board, opponents' seats (deeds + bills), your deeds + bill stacks at the bottom, cards dealt from the deck and flipped, deeds fly to the buyer. Phone: seats strip on top, Log behind a tap; laptop: seats left, slim side panel right. Shared `css/table.css` + `js/table.js` = byte copies of `_table/`. Research: builder scratchpad `table/monopoly/real.md` |
| Edge pass (v1.7, 2026-10-20) | done: 66 listed, 64 tested, 21 failed, 20 fixed, 1 accepted (tokens cover square text, as on a real board); live @ 74a9af3; see below |
| Visibility pass (v1.8, 2026-10-21) | done: phone Play board zooms ~1.75-2.3x onto the side where the action is (camera follows the mover / lot being bought), mini-map button = whole board; phone names + prices printed upright on every side; laptop board full height (574→704 px at 1280×800), your area top of the right column, one-line player rows; landscape hides the title bar; pieces on one space spread in a grid. Harness: builder scratchpad `vis/monopoly/` (`shots.mjs`, `check.mjs`, `taps.mjs`, before/after shots) |

| Improve pass (v1.9, 2026-10-27) | done, live: opens on Play; stronger Hard (`js/ai.js`: real-gain trades, mortgage loose lots to build); shared kits wired in: `_coach` (guided first game `js/tutorial.js`, rules sheet in Settings > Learn), `_profile` (`js/profile-mono.js`: My stats button in header, 11 achievements, Daily = short game vs two Hard on the day's seed, rated unless Hint/Undo used), `_pwa` (install + offline, `tools/pwa-check.mjs` 18/18); Undo (last 6 of your moves, local games, not in the Daily); Replay at game over (frames in `S.rec`, ≤1500); house rules Starting cash $1,000/$1,500/$2,000 + No rent in jail; board feel in `js/boardview.js` (hop arc, landing squash, house/hotel drop, laptop-only tilt, grain overlay on `.cam::after`), all off under Animations off / reduced motion. Tests 63 (`tests/options.test.js` new) |
| Follow-up (v1.10, 2026-10-27) | done: Medium weighs a trade by build power like Hard (`cfg.medReal`) and keeps $200 not $300 before building (`cfg.medReserve`); ratings Easy 1200 / Medium 1350 / Hard 1470 (measured). `abandonGame()` in app.js: New game / Daily / guided game over an unfinished game vs computers records a loss (`extra.quit`), not for the guided game, pass-and-play, online, or before the first throw; `tests/quit.test.mjs` (WebKit, in `npm test`). Tight zoomed centre: `fitCenter()` adds `.tight` → text flows round the mini-map, buttons full width. Build 14 |

| Fit pass 2026-11-27 (v1.14, build 20) | done: crowded 6-player late game (12-letter names, you with 16 deeds, 6 pieces on one space) checked at 393/320/659×393/1280/1440. Fixed: 320 px Log button off-screen + Manage squeezed; 320 px opponents' names 4-5 letters → 8; sideways your deeds were cut off (14 of 16 hidden) → wrap onto 3 rows; laptop your deeds 26 → 44 px (2 rows); your deeds list (tap your deeds) grouped by colour set. `tests/fit-ui.mjs` (WebKit, in `npm test`, seen failing 15× on v1.13) |
| Wave 3 (v1.11, 2026-10-28) | done: `Engine.fromSetup` (setup switches → rules, local + online; `goAroundFirst` had never reached the engine), rules `evenBuild` (default true) + `parkingSeed`; Medium spreads houses itself when even building is off; one-line note per rule on the Play setup; pot on the Free Parking corner; rules sheet Videos tab (4 oembed-checked links in `js/tutorial.js` `VIDEOS`). Computer speed + remembered setup already existed. Tests 71 + quit + pwa-check 18/18. Ladder per rule: see Measured strength |

## Edge pass (v1.7) scenario summary
Scenarios list + results: builder scratchpad `edge/monopoly/scenarios.md`; WebKit harness `edge/monopoly/ui.mjs` (69 UI checks at 320/393/659-landscape/640/1280/1440/1920 widths), engine probes `probe.js`, node tests `tests/edge.test.js` (8).
| Area | Tested | Failed → fixed |
|---|---|---|
| Table look (deck overlap, phone names, houses, bills, chest art, float) | 10 | 9 → 8 fixed: centre scales to clear the decks (`fitCenter`), phone short street names, upright houses, chest glyph, no repeated card line, bill text, float from bills; tokens over text accepted |
| Rules corners (ties, debts, cards, house shortage, Chairman ×7, back-3 onto Chest, both jail cards out) | 20 | 2 → time-limit tie names every tied player; a debtor on another's turn gets their own 3 trade offers |
| Players (all-computer, 8 seats, emoji names, pass-and-play) | 4 of 6 | 0 (P4 "You" on a computer, P6 online leaver not run) |
| Taps and timing (double-tap Buy, stray New game, taps while computers play, Log open) | 12 | 4 → 350 ms guard after the centre changes, New game needs a 2nd tap mid-game, DOM only replaced when changed, Log sheet refreshes live |
| Devices (320 to 1920, landscape, zoom, reload, two tabs, hidden tab) | 11 | 5 → seat lists scroll on laptop/landscape, no dice re-tumble on reload, two tabs adopt the newer game, hidden tab pauses |
| Odd states (all 28 deeds, $25k, $0, end screens) | 7 | 1 → short amounts ($25k) in a crowded phone strip |

## Sound map (v1.5, `js/fx-game.js` `events()`; driven by the state diff, so computer + online moves sound the same)
| Game event | Sound | Animation |
|---|---|---|
| Dice thrown | `diceRoll` ×2 (one per die), `diceLand` as the 450 ms tumble ends | existing CSS tumble |
| Token walks | `hop` (custom, quiet) per square passed, `place` on arrival; `slide` for >12-square card jumps | existing glide (obeys Speed / off) |
| Pass Go / land on Go ($400 rule) | `coins` when the token crosses Go | "+$200" floats on the row, cash counts up |
| Chance / Community Chest | `cardFlip` on arrival | the card note flips in (rotateY) |
| Buy / win an auction | `stamp` (+ `train` whistle for a railroad) | square flashes in the buyer's colour |
| Auction opens / bid | `ding` (low) / `chip` | — |
| Rent | `coins` on arrival | gold coin flies payer token → owner token |
| Taxes, card fees, jail fee, interest, unmortgage | `coins` (pitch .9) | "−$N" float + count down |
| Go to jail | `clank` (custom metal bars) | jail square shakes |
| Roll out of jail / use jail card | `whoosh` / `cardSlide` | — |
| Build / hotel | `place` (hotel lower) | square pops; hotel = `big` sparkle |
| Sell building / mortgage | `slide` / `cardFlip` (low) | — |
| Trade offered / accepted / declined | `cardSlide` / `cardDeal` / `cardSlide` (low) | — |
| You are short of cash | `alarm` (only you) | — |
| Bankruptcy | `sink` | board shakes |
| Colour set completed, Free Parking pot | — | `celebrate big` (ding + stars) on the square |
| Becomes YOUR turn / bid / trade answer | `turn` chime | main button pulses |
| Illegal tap (engine refuses) | `error` | — |
| Game over | `celebrate win` (winner's colour confetti) if you won or only computers played, else `lose` | — |
Computer / other players' sounds play at 0.8 volume. Reload or new game = no replayed sounds.

## Measured strength
1,000 computer-only games per table, seats rotated, `tools/sim.js` (raw JSON in `docs/sim-*-v2.json`). Fair share: 25% at 4 seats, 50% at 2. v1.9 (2026-10-27) before → after:
| Table | Result |
|---|---|
| Hard vs Medium, 2 seats | Hard 53.6% → **68.4%** (test: ≥60% in 300 games) |
| Hard vs 3 Medium | Hard 32.1% → 37.8% |
| Medium vs 3 Easy | Medium 77.8% |
| Hard, Medium, 2 Easy | 59.1 / 31.2 / 4.9% → 63.2 / 29.3 / 3.75% |
| Hard vs Easy, 2 seats | Hard 63.7% → 79.1% |
| Medium vs Easy, 2 seats | Medium 45.4% → **70.8%** in v1.10 (test: ≥60% in 400 games); 19/1000 end at the safety stop (was 2) |
| v1.10 recheck (1,000 games) | Hard vs Medium 68.4% → 66.7%. 400 games: Hard vs 3 Medium 38.5%, Medium vs 3 Easy 88.8%, Hard/Medium/2 Easy 65.3/29.0/2.9%, 4 Medium 0 stalls |
| 4 Medium | 0 of 1000 hit the safety stop, avg 184 turns; with Hard's new trading, stalls stay 0 thanks to `stuckRound: 40` |
**v1.11 ladder per rule (2026-10-28, 300 games each, one-on-one; Hard vs Medium / Medium vs Easy):** base 66.7 / 69.0%; Free Parking + $500 seed 63.0 / 68.0; $400 on Go 66.0 / 63.3; auctions off 78.0 / 76.3; pass Go first 68.3 / 69.7; build in any order 71.3 / 63.3; no rent in jail 62.0 / 63.7; short game 74.7 / 71.7. Time limit was broken (20 rounds: Easy beat Medium 65%, Hard 49% vs Medium) → after `AI.clock`: 20 rounds 60.8 / 84.7 (500/300 games), 40 rounds 57.0 / 82.7; 4 seats Hard/Medium/2 Easy at 20 rounds 51.3 / 28.3 / 10.2 each, at 40 rounds 60.0 / 27.0 / 6.5. Test: `options.test.js` "Time limit" (Medium ≥60% vs Easy, Hard ≥50% vs Medium; 34% / 44% on v1.10).
v1.10 cause: Medium's even set swaps handed Easy a set Medium then couldn't out-build (no trading → Medium 63% but 39/400 stalls). Knob runs (400 games vs Easy / vs Hard): reserve 150 64.8% / Hard 63.3%; medReal alone 56-57%; medReal+250 63.0% / 67.2%; **medReal+200 67.4% / 66.7%** (shipped).
v1.3 (2026-10-20): Medium/Hard now trade to finish colour sets. Before that ~60% of 4×Medium games hit the 4,000-turn safety stop; now 0/1000 (11 of 4000 across the other tables). Hard's lead over Medium shrank (was 59.6%) because Medium trades too; ~12 knob experiments (block premium, cash edge, reserve, house cap, extra offers) all landed at 30-32%.

## Authorized next steps
- 2026-10-19 manager brief (phase 1 + phase 2): build all of the above, ideas doc + build the good ones, online when `Board and Card Games/_online/README.md` exists.

## Standing instructions (Tim's words)
- "Base the style off of what I did with the other games with a similar aspect and thought process behind it"
- "build regular play online with a computer or other online players for all the games and their common varients that match exactly the play of the in-person game."
- "Brainstorm what additions you can do to the game with data, exploration, theory, etc."
- "Really work on the webdesign of the games, aswell as art, fitting it with an iphone and computer"
- "make sure that everything works properlly without errors or whatnot."
- "Make sure to get everything right like rules and artwork and specific numbers of cards, routes, details, etc."
- Money $0, static GitHub Pages, no copied publisher art or rulebook text.
- "add opptional sounds you can add to the games that reflect what's happening in the game accurately as well as win celebrations, and other fun annimations to go along with everything. Just make sure everything is customizable in the settings so the user can play as preffered." (2026-10-20)
- "could you also make sure that each of the games also have a look to them so that the game (either board or card layout) looks almost identical to how the board or card layout looks like in real life, so it's easy to understand if you've already played it before, and also so it feels more like you're actually playing in real life rather than you're playing it online. Even things like how youre cards or other things are laid out infront of you, make it look like they are actual cards laid out similar to how it looks like in real life. Make the decks look like actual decks. Make the board have the same design as it does in real life with the same layouts. It should look kind of like you're looking through a camera that is connected to a user's glasses that is playing in real life (not actually, but the layout and style of everything should be similar)." (2026-10-20)
- "for a lot of the games the cards or board layout is too small to easily see what's going on. Some games just need small design imporvements like filling the screen with the board view and fitting the cards and other things in the empty space, some have severe errors like TTR. Fix this so the view of what's happening and where everything is is very clear. Consider parts of the board that are dense in what's happening and if the user can reasonably see it." (2026-10-21)
- "I've noticed the games often have good user interfaces but could be improved especially when a scenario happens that the game might've not really thought about or whatnot. Could you focus on making each game perfect especially in scenarios that the game doesn't expect or are a little weird." (2026-10-20)

## Traps
- 2026-12-01: My stats tabs carry `data-tab` too; `js/profile.js` now stops that tap from reaching the page's tab handler (it threw and changed tab). Keep it when re-copying the kit.
- **2026-12-30: game-pwa kit 1.5.0** (build 24): the "New version" check no longer fires on a deploy that didn't happen. A newer server date is only a hint now; the live files must really differ (`js/pwa.js`, `sw.js`, `tools/pwa-check.mjs` copied unchanged).
- **Kits re-copied 2026-10-28 (sweep, 30629be):** game-coach 1.2.0 (offer `place:'auto'`, `avoid` Start game) and game-pwa 1.4.0, build 18, v1.12. Earlier, **2026-10-27 (kitfix):** game-coach 1.1.0 (rules tabs wrap instead of scrolling sideways; a note beside a tall target keeps title + 2 lines + buttons) and game-pwa 1.3.0 (`data-extra` on the pwa.js tag caches files loaded later by script). Copies stay byte-identical to `../_coach` / `../_pwa`.
- **online.js cache stamp (2026-10-27):** every import of `js/online.js` uses `?v=9e5f984d` (2026-12-16: + "Find players" button, 2-digit codes), the `_online` content stamp. After a re-copy: put the new stamp from `node ../_online/tools/stamp.mjs` there, bump the importing file's `?v=` (and pwa.js `data-version`), then `node ../_online/tools/stamp.mjs --check .` must say OK.
- Online test account: none needed (anonymous Firebase login). The two-browser script lives in the builder scratchpad, not the repo; rooms expire by TTL within 3 days (QA left room 8JKNT, a test left 3RLYE).
- Never edit `js/online.js` here: re-copy it from `Board and Card Games/_online/` when that module changes.
- Never edit `js/coach.js`, `js/profile.js`, `js/pwa.js`, `sw.js`, `css/coach.css`, `css/profile.css`: re-copy from `_coach/`, `_profile/`, `_pwa/`. Game parts live in `js/tutorial.js` and `js/profile-mono.js`. Check offline with `NODE_PATH=~/.claude/tools/node_modules node tools/pwa-check.mjs`.
- Never edit `js/fx.js`: re-copy it from `Board and Card Games/_fx/`. Game sounds/effects live in `js/fx-game.js`; `BoardView.speed` (1 / 0.5 / 0) and the `fx-noanim` / `fx-fast` classes on `<html>` make the existing token glide and dice tumble obey Settings.
- Never edit `js/table.js` / `css/table.css`: re-copy from `Board and Card Games/_table/`. `.gitattributes` marks the three shared copies `-text`, because with `autocrlf=true` a merge rewrote them as CRLF and the byte-copy test failed (2026-10-20).
- Run tests as `npm test` (node --test with explicit files; a bare `node --test tests/` fails on Windows).
- The engine clones state on every `apply` (fast hand-written deep copy). Never mutate a state you got back; `AI.hint` temporarily flips the seat's level and restores it.
- `rules.manualDice` lets an action carry its own dice: tests only (and a future "real dice" mode). Online seats must never get it.
- Utility rent from a card rolls new dice (official); the odds code values that as 10 × 7.
- Card decks: drawn from the top, put under the bottom; Get Out of Jail Free is held out until used.

## Decisions
- Edition: 2008+ US classic (Income Tax $200, Luxury Tax $100). Pre-2008 taxes are a switch.
- Odds are per throw ("share of all landings"); per-turn = × throws per turn (1.166 stay / 1.187 leave-fast).
- Payback = (price + houses) ÷ expected rent per opponent turn.
- Trade value = cash + sell-off value + 10 rounds × change in income once full sets have 3 houses.
- Short game = 2008+ booklet (3 free deeds, hotel at 3 houses, one jail try, ends at the first bankruptcy). Time limit = 2 paid deeds + a round count.
- House rules offered: Free Parking pot (+ optional $500 seed, refilled after each win), $400 on Go, Pass Go before buying, Build in any order (even building off; selling also any order; a hotel still needs 4 houses on that street), No rent in jail, Starting cash, Pre-2008 taxes. "No auctions" = Auctions switch off. Each switch has a one-line grey note (v1.11). Setup → engine rules go through `Engine.fromSetup` only.
- 2026-11-25 Catan lessons (v1.13, 2e211c4): the winning move stays 5 s (2.5 s Fast) with the winner's seat glowing gold, then Game over; phone board keeps its zoom at game over; New game/Leave only in the middle once over; random first thrower vs computers + online (`Engine.newGame(..., first)`, rounds count from them; guided game keeps you first, Daily from its seed); quit-as-loss only after your own first throw. Already fine: nothing secret to reveal, no repeated computer offers (0 of 750 in 60 self-play games), 520 ms per computer move. Checked headless WebKit 393×659 + 1280×720 from a saved near-end game (no scroll, no errors).
- Fit pass 2026-11-27 (not Tim's choices, flagged): at 320 px your bar plate is just your colour dot (no room for 3 letters beside five buttons); 360-459 px bar buttons 7 px side padding; deed cards in front of you stay art (names 4-7 px; a readable name needs a ~60 px card) — the readable list is the deeds sheet, now one group per colour set; laptop deeds wrap to 2 rows, sideways to 3.
- Max 3 trade offers per seat per turn (`Engine.offersLeft`; keeps computer games moving). Safety stop at 4000 turns → richest wins.
- Default tab Play for a first visit (was Odds until v1.9); returning visitors keep their last tab.
- v1.9 (not Tim's choices, flagged): Daily = official short game vs two Hard computers on the day's seed; achievement names (Landlord, Tycoon, Full table, Colour set, Hotelier, All aboard, Deep pockets, Fast money, Hat trick, Daily player); ratings Easy 1200 / Medium 1300 (judgement) / Hard 1435 (measured +134; v1.10: 1200 / 1350 / 1470, both measured); My stats pill in the header; Undo keeps 6 moves and is off in the Daily; leaving an unfinished Daily = loss; online rooms now carry startCash/noJailRent too; tutorial wording.
- v1.11 time-limit computers (`AI.clock`, knobs `clock/clockBid/clockAuction/clockHardBuild`): with a round limit, net worth decides, so Medium/Hard stay in jail, never pay mortgage interest, value trades over the rounds left, send lots nobody needs to auction and bid up to face value, and Hard builds only houses that pay back in the rounds left. Before: Easy beat Medium 65% and Hard ≈ Medium at 20 rounds. Only active when `roundLimit` > 0.
- Giving up is allowed only when cash + everything sellable/mortgageable can't cover the debt (or nothing can be sold right now). A debtor may offer trades.
- Mortgage money uses integer math: interest = ceil(price/20), unmortgage = price/2 + ceil(price/20).
- Computer trades (v1.3): Medium/Hard offer set-completing trades at end of turn (1 per turn), cash-balanced to the fair meter (never worse than -$50 for the other side); a declined offer isn't repeated for 6 rounds. Hard won't sell a lot that finishes someone else's set without a 25% premium. Easy never trades.
- Visual pass v1.4 (not Tim's choices, flagged): phone board (<560px) shows each lot's price instead of a blank square; owned lots are tinted 20% toward the owner's colour; owner strip 18u on phone; phone header 44px with no version (Settings shows it); laptop panel 480px; tokens are CSS-transformed (style.transform) so they glide.
- v1.5 effects (not Tim's choices, flagged): Sound & effects sits in Settings after Play; railroad buys whistle; jail = custom metal clank; set completion and hotels get the "big" sparkle; computer sounds at 0.8 volume; Fast = half durations.
- v1.6 table look (not Tim's choices, flagged): dark wood surface; far rows printed upside down like a real board seen from your seat; tokens are original pewter silhouettes on a base in the player's colour; cash shown as a greedy bill breakdown; owner strip + tint kept; Hint/Manage/Trade moved to your bottom bar; Log behind a tap on phone; decks show on the Play tab only; laptop board shrank (~582px at 1280 wide) to fit seats + side panel.
- v1.7 edge pass (not Tim's choices, flagged): a time-limit tie is shared ("Game over · tie", the rulebook has no tie-break); 3 trade offers per seat per turn (not per turn); New game mid-game needs a second tap within 3 s (toast); phone board uses short street names (e.g. "PENN. RR", "N. CAROLINA"); crowded phone strip (5+ opponents) shows "$1.5k" amounts without bills; new chest glyph; taps on the centre ignored for 350 ms after it changes.
- v1.8 visibility (not Tim's choices, flagged): phone Play board starts zoomed (Settings key `zoom`, toggled by the board button, remembered per device); zoom = names at ~12.5 px (clamped 1.6-2.4x); camera keeps the action's row against the view edge, dice/buttons on the free middle; decks hidden while zoomed (card just flips over); mini-map (27% of board) shows owners, pieces (mover ringed white) and the zoomed frame in red; phone short names/prices upright on all four sides (laptop keeps the real upside-down print); game over shows the whole board; landscape hides the title bar during a game; laptop: your area moved from under the board to the top of the right column, player rows one line, print 12.5→14.5u, owner strip 9→13u.
- Not fixed, Tim's call (from the table-look review): drop owner tints/strips, seat opponents around the board edges, dice as the Roll button, redesigned deeds, redrawn corner art.
- Online: privateView is empty (nothing secret but the seed and deck order, which publicView hides). The room creator's browser runs the engine and the computers.

## NOT verified
- House shortage auction (two players wanting the last houses) is not modelled: first come, first served.
- The trade value formula is a reasoned model, not checked against expert trade data.
- Online with 3+ people on real phones (tested: two headless browsers, WebKit 393 px + Chromium laptop, 70 moves, reload, leave).
- Rule-impact table (idea 12) was dropped when computer games stalled; now they finish (v1.3), so it could be revisited.
- ~~Hard beats Medium only modestly~~ fixed in v1.9 (68% one-on-one); ~~Medium still loses to Easy one-on-one (44%)~~ fixed in v1.10 (71%).
- v1.10: quit-as-loss checked in headless WebKit 393 only (`tests/quit.test.mjs`, seen failing on v1.9); the `.tight` centre checked headless WebKit at 320/393/659×393/1280 for Roll, Buy and Auction only (debt, jail and card screens at 320 not looked at).
- v1.9: tutorial, replay, undo, My stats, Daily checked in headless WebKit (393/320/659-landscape/1280/1440) and node tests only; hop/drop/tilt measured via the Web Animations count, never watched on a real iPhone. ~~The Buy/Auction buttons are clipped at 320px in the zoomed board~~ fixed in v1.10. Online games with the new rule options not played.
- v1.4 token glide and owner tint checked only in headless WebKit/Chromium screenshots, not on a real iPhone.
- v1.5 sounds were never heard by a person: headless WebKit has no Web Audio; tests use a fake AudioContext. Online sounds from snapshots not tested with two browsers. Confetti seen in headless screenshots only.
- v1.6 card deal/flip and deed flights were counted in a 60 s headless WebKit play run; not seen on a real iPhone.
- v1.7: all checks headless WebKit only (393/320/landscape/laptop), not a real iPhone. Not run: a computer seat named "You", online leaver/host leaving. The double-tap guard, Log refresh and two-tab sync have UI-harness checks only (seen failing first), no node tests. The tie and offers fixes have node tests (seen failing first).
- v1.8: zoom camera, mini-map and upright names checked in headless WebKit + Chrome only (393/320/659-landscape/1280/1440); not on a real iPhone. No drag-to-pan or pinch (toggle only). Odds/Table tabs on phone unchanged (board 350 px, values ~9 px; the panel below needs the room). Pieces still cover a square's name when they stand on it (accepted in v1.7). 8 seats in landscape: seat list scrolls (unchanged).
- Fit pass 2026-11-27: headless WebKit only, crowded state injected (not reached by real play); trade/manage sheets scroll inside themselves at 320 (accepted); laptop side-panel names cut to ~8 letters ("Bartholo…") unchanged; bar buttons 33-34 px tall (brief asks ~36), unchanged.
- Lobby shows a just-joined friend as offline for a few seconds (presence heartbeat lag).
