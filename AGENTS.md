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

- Requests and negotiations use separate index and dynamic detail routes, with transitions delegated to the existing prototype store, so sidebar navigation and transaction state remain consistent.
- User-flow documentation is isolated in new presentation components and static content; it must not change operational authentication, investment data, or transaction logic.
- Activity History reads the existing prototype activity log without changing transaction state; local-calendar filtering and CSV serialization live in tested pure helpers.
- Auth presentation is scoped to the auth shell and routes; use existing prototype store actions, keep identity photos in component memory, and never present demo OTP or photo capture as real identity verification.
- Overview uses a read-only data hook and scoped presentation styles; exclude prototype records predating account membership and omit month-change badges without recorded historical balances, so new accounts do not inherit demo holdings or invented comparisons.
- Dashboard colors are scoped to the investor shell; sidebar preferences use a separate presentation context and storage key so account and transaction state remain unchanged.
- Partners presentation reads existing partner records, deriving absent status from verification/license fields and allowing an optional logoUrl without mutating seed data; card rotation applies only to decorative backgrounds to keep text sharp.
