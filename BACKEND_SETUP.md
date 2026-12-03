# COFIOS backend setup

The production backend code is in:

- `supabase/migrations/202603220001_cofios_core.sql`
- `supabase/functions/server/index.tsx`

The repository does not contain a Supabase management token, so applying database
migrations and deploying Edge Functions cannot be performed from the local
terminal. Complete these two one-time deployment actions before testing accounts:

1. In the connected Supabase project, open **SQL Editor**, create a new query,
   paste the complete migration file, and choose **Run**.
2. In **Make Settings → Supabase**, choose **Deploy/Re-deploy Edge Function**.

After deployment, this URL must return HTTP 200 and JSON containing
`"service":"cofios-api"`:

```text
https://<project-id>.supabase.co/functions/v1/make-server-9a3dcdc9/health
```

## Product and demo modes

- Production is the default. It starts directly in the authenticated app and uses
  real Supabase data.
- Set `VITE_DEMO_MODE=true` only for internal prototype demonstrations. Demo mode
  enables seed data, persona switching, simulation controls, and the prototype
  launcher.

## Payment status

The connected backend uses `provider_mode = sandbox`. It does not receive, hold, or
transfer real money. A licensed bank/payment provider must replace the sandbox
adapter before enabling real common-fund custody.
