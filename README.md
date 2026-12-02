# Blastburrow (published build)

Built artifact of Blastburrow, served at https://nphuctan-svg.github.io/

Source lives in a private repo (`nphuctan-svg/blastburrow`). This repo holds only what
the browser downloads, so the game can be played without exposing the project's history.

- Single player: Adventure, Arena (vs bots), Expeditions, Journal
- Local 2-player co-op on one keyboard
- Online rooms need the game server (WebSocket + SQLite), which is not part of this
  static build. The Play Online button is present but has no backend here.
- Installable as a PWA; progress is stored in the browser profile.

Generated, do not edit by hand. Rebuilt from source with `npm run build`.
