#!/usr/bin/env bash
# Links this folder to the Vercel project, copies the two public Supabase
# settings from .env.local into Vercel (production), and deploys.
# Run it yourself:  VERCEL_TOKEN=your-token bash scripts/deploy-vercel.sh
# (or run `npx vercel login` first and leave VERCEL_TOKEN unset).
# Values are read from .env.local and never printed.
set -euo pipefail
cd "$(dirname "$0")/.."

PROJECT="${VERCEL_PROJECT:-air-bnb}"
VC=(vercel)
[ -n "${VERCEL_TOKEN:-}" ] && VC+=(--token "$VERCEL_TOKEN")

[ -f .env.local ] || { echo "No .env.local found. Copy .env.example and fill it in first."; exit 1; }
set -a; . ./.env.local; set +a

echo "1/3 Linking to Vercel project '$PROJECT'..."
"${VC[@]}" link --yes --project "$PROJECT" >/dev/null

echo "2/3 Setting Supabase settings for production..."
for name in NEXT_PUBLIC_SUPABASE_URL NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY; do
  value="${!name:-}"
  [ -n "$value" ] || { echo "  $name is empty in .env.local"; exit 1; }
  "${VC[@]}" env rm "$name" production --yes >/dev/null 2>&1 || true
  printf '%s' "$value" | "${VC[@]}" env add "$name" production >/dev/null
  echo "  $name set"
done

echo "3/3 Deploying to production (takes a minute or two)..."
"${VC[@]}" deploy --prod --yes
echo "Done."
