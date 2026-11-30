<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Game architecture
- Keep vehicle simulation, input mapping and scoring in pure TypeScript under src/game/sim; this makes handling testable without a renderer.
- Render the game on the client-only index route with one persistent R3F Canvas and one simulation stepper; this avoids SSR and per-frame React updates.
- Use +Z at yaw zero; throttle moves along the car heading and positive steering turns left from the chase camera.
- Store the track dimensions in the simulation and share them with scene geometry so the visible surface and scoring agree.
- Resolve scene colors from CSS semantic tokens using the palette helper; source models are CC0 assets loaded via asset pointers.
- The scene wrapper sets data-scene-ready after the car is loaded and rendered; use the bundled 3d-game verification harness to inspect desktop and mobile.
