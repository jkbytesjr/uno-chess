# UNO Chess — Check & Draw

Chess with optional UNO cards. Play the AI or a friend online (peer-to-peer, no sign-in), and climb a global Elo leaderboard.

## ▶ Play now

**https://uno-chess-jkbytes.vercel.app**

No install, no account. On first visit you pick **Mobile** or **PC** (this sets the layout; change it later in Settings → Layout), then choose a username.

![Game board with UNO hand](docs/game.png)

🎬 **Watch the 1-minute intro video: [MP4](docs/intro.mp4) · [WebM](docs/intro.webm)** (it also plays inside the game: ❓ Help → Watch the intro video).

## How to play

*New to it? Press **❓ Help** in the game (or Settings → How to play) for a one-minute interactive guide.*

**Chess** works as normal: castling, en passant and promotion all included. Drag a piece (or click it, then click a square) to move. **Checkmate is the only way to win.**

**UNO cards** are optional. Each turn you may play one card before your chess moves.

- **Number card (N):** you make **N consecutive chess moves** this turn.
- **Skip:** the opponent loses their turn.
- **Reverse:** swap two of your own knights, bishops or pawns.
- **+2:** the opponent draws 2 cards, and you revive up to 2 of your captured pieces.
- **Wild:** puts a 2×2 shield zone on the board.
- **+4 (Wild +4):** the opponent draws 4 cards, and one enemy piece is frozen for 4 of their moves.
- **Ultra Reverse (ultra rare, 1 in the deck):** the board is mirrored and the armies switch sides.

**Card rules**
- Play a card that matches the active colour or number (or a Wild).
- Down to one card? Press **CALL UNO!** or draw 2 as a penalty.
- **You can't deliver checkmate while you still hold cards.** Empty your hand first, or the mating move is blocked.

**Premoves:** while it's the opponent's turn, click or drag one of your pieces to queue a move (shown in red). It plays automatically when your turn starts if it's still legal. Right-click or tap the queued move to cancel it. Toggle in Settings.

**Themes:** Settings → 🎨 Themes lets you change the board colours, piece style and page background. Your choice is remembered.

**Puzzles (🧩):** 104 checkmate puzzles (mate in 1, 2 and 3), each verified by the game's own engine. You get a puzzle rating that goes up for clean solves and down for mistakes or hints.

**Stats (📈):** your record, win rate, streaks, checkmates, cards played, results by time control and bot, and recent games. Stored on your device.

**Time controls:** Bullet (1+0, 2+1), Blitz (3+0, 3+2, 5+0), Rapid (10+0, 15+10), Classical (30+0) or no clock. Pick one when you choose your bot.

## Modes

- **Vs bot:** pick an opponent by Elo, from Rookie Rae (400) to Titan (2600), or set any Elo from 300 to 2800 with the slider. The higher the Elo, the stronger and more accurate the bot.
- **Online:** press **Online → Create game** and send the code to a friend. They press **Join** and enter it. It connects directly between browsers (WebRTC).
- **Ranks (🏆):** the global leaderboard, your online record, and your record against the AI.

| Online play | Global leaderboard |
|---|---|
| ![Online](docs/online.png) | ![Leaderboard](docs/leaderboard.png) |

A ranked result only counts when **both players report the same outcome** for the same game.

## Project layout

- `index.html`: the whole game (single file, no build step)
- `api/`: Vercel serverless functions for the leaderboard (`/api/leaderboard`, `/api/report`)

## Deploy your own

1. Import the repo into Vercel (**Add New → Project**). No build settings are needed.
2. In the project: **Storage → Create → Upstash Redis** (free tier), connected to all environments. This sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
3. Redeploy.
4. For GitHub Pages: **Settings → Pages → `main` / root**, then set `API_BASE` near the top of the script in `index.html` to your Vercel URL so both copies share one leaderboard.

## Run locally

Open `index.html` in a browser. The AI and peer-to-peer play work offline-ish. The global board needs the Vercel API.
