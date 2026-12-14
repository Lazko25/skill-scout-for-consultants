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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Consultant data lives in `src/lib/consultants.ts` and the ranking logic in `src/lib/matching.ts` (pure functions, tested in `src/test/matching.test.ts`). Why: the page only renders; matching stays testable and swappable (e.g. for an AI analysis).
- All user-facing copy is in French (`<html lang="fr">`). Why: the app targets French ESN sales staff.
- Sort, skill filter and the client's criteria live in the URL search params of `/` (`tri`, `competences`, `budget`, `demarrage`), validated with zod and clamped in the component; their logic is in `src/lib/matching.ts`. Why: a filtered view can be shared or reloaded.
- Staffability (budget, start date) is computed in `assessStaffing` and applied inside `rankConsultants`; each consultant carries a machine-readable `availableFrom` next to the display text. Why: one place decides who is staffable, and dates are never parsed from French copy.
