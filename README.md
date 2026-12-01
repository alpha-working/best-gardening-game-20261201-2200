# Rainledger Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/alpha-working/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/alpha-working/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Rainledger Garden is an original static browser gardening game. Plant seasonal crops, keep soil damp, read the rain forecast, harvest on different schedules, sell produce, and buy the next season's seeds.

Play locally by serving the `game/` directory with any static file server, or run `node serve.ts` and open the local page it prints. Controls: WASD or arrow keys move, mouse clicks a bed, 1-4 choose tools, Q/E choose seed, Space acts, Enter ends the day, R refills the watering can.

The entry program is `main.ts` at the repository root. It copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun game library.
