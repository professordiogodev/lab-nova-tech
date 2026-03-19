#!/usr/bin/env bash
# ──────────────────────────────────────────────────────────────────────────────
# NovaTech API – Integration Test Suite
# ──────────────────────────────────────────────────────────────────────────────

set -euo pipefail

BASE="http://localhost:3000"
PASS=0
FAIL=0
RESULTS=()

# ── Helpers ──────────────────────────────────────────────────────────────────

pass() {
  PASS=$((PASS + 1))
  RESULTS+=("PASS  $1")
  echo "  ✅ PASS: $1"
}

fail() {
  FAIL=$((FAIL + 1))
  RESULTS+=("FAIL  $1  ── $2")
  echo "  ❌ FAIL: $1 ($2)"
}

# ── Start server ─────────────────────────────────────────────────────────────

echo "Starting server..."
cd "$(dirname "$0")/server"
node server.js &
SERVER_PID=$!
cd - > /dev/null

cleanup() {
  echo ""
  echo "Stopping server (PID $SERVER_PID)..."
  kill "$SERVER_PID" 2>/dev/null || true
  wait "$SERVER_PID" 2>/dev/null || true
}
trap cleanup EXIT

sleep 3
echo ""

# ── 1. Health check ─────────────────────────────────────────────────────────

echo "── Health ──"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/health")
if [ "$HTTP_CODE" = "200" ]; then
  pass "/health returns 200"
else
  fail "/health returns 200" "got $HTTP_CODE"
fi

BODY=$(curl -s "$BASE/health")
if echo "$BODY" | python3 -m json.tool > /dev/null 2>&1; then
  pass "/health returns valid JSON"
else
  fail "/health returns valid JSON" "invalid JSON"
fi

# ── 2. /api/products ────────────────────────────────────────────────────────

echo "── Products ──"
BODY=$(curl -s "$BASE/api/products")
if echo "$BODY" | python3 -m json.tool > /dev/null 2>&1; then
  pass "/api/products returns valid JSON"
else
  fail "/api/products returns valid JSON" "invalid JSON"
fi

COUNT=$(echo "$BODY" | python3 -c "import sys,json; print(len(json.load(sys.stdin)['data']))")
if [ "$COUNT" -ge 20 ]; then
  pass "/api/products has >= 20 items ($COUNT)"
else
  fail "/api/products has >= 20 items" "got $COUNT"
fi

# Filter by category
FILTERED=$(curl -s "$BASE/api/products?category=1")
FCOUNT=$(echo "$FILTERED" | python3 -c "import sys,json; print(len(json.load(sys.stdin)['data']))")
if [ "$FCOUNT" -gt 0 ] && [ "$FCOUNT" -lt "$COUNT" ]; then
  pass "/api/products?category=1 filters correctly ($FCOUNT items)"
else
  fail "/api/products?category=1 filters correctly" "got $FCOUNT items"
fi

# ── 3. /api/sales ───────────────────────────────────────────────────────────

echo "── Sales ──"
BODY=$(curl -s "$BASE/api/sales")
if echo "$BODY" | python3 -m json.tool > /dev/null 2>&1; then
  pass "/api/sales returns valid JSON"
else
  fail "/api/sales returns valid JSON" "invalid JSON"
fi

COUNT=$(echo "$BODY" | python3 -c "import sys,json; print(len(json.load(sys.stdin)['results']))")
if [ "$COUNT" -ge 20 ]; then
  pass "/api/sales has >= 20 items ($COUNT)"
else
  fail "/api/sales has >= 20 items" "got $COUNT"
fi

# Filter by store
FILTERED=$(curl -s "$BASE/api/sales?store=NovaTech%20Lisboa%20Centro")
FCOUNT=$(echo "$FILTERED" | python3 -c "import sys,json; print(len(json.load(sys.stdin)['results']))")
if [ "$FCOUNT" -gt 0 ] && [ "$FCOUNT" -lt "$COUNT" ]; then
  pass "/api/sales?store=... filters correctly ($FCOUNT items)"
else
  fail "/api/sales?store=... filters correctly" "got $FCOUNT items"
fi

# ── 4. /api/reviews ─────────────────────────────────────────────────────────

echo "── Reviews ──"
BODY=$(curl -s "$BASE/api/reviews")
if echo "$BODY" | python3 -m json.tool > /dev/null 2>&1; then
  pass "/api/reviews returns valid JSON"
else
  fail "/api/reviews returns valid JSON" "invalid JSON"
fi

COUNT=$(echo "$BODY" | python3 -c "import sys,json; print(len(json.load(sys.stdin)['reviews']))")
if [ "$COUNT" -ge 20 ]; then
  pass "/api/reviews has >= 20 items ($COUNT)"
else
  fail "/api/reviews has >= 20 items" "got $COUNT"
fi

# Filter by min_rating
FILTERED=$(curl -s "$BASE/api/reviews?min_rating=5")
FCOUNT=$(echo "$FILTERED" | python3 -c "import sys,json; print(len(json.load(sys.stdin)['reviews']))")
if [ "$FCOUNT" -gt 0 ] && [ "$FCOUNT" -lt "$COUNT" ]; then
  pass "/api/reviews?min_rating=5 filters correctly ($FCOUNT items)"
else
  fail "/api/reviews?min_rating=5 filters correctly" "got $FCOUNT items"
fi

# ── 5. HTML pages ───────────────────────────────────────────────────────────

echo "── HTML Pages ──"
STORES_HTML=$(curl -s "$BASE/stores")
if echo "$STORES_HTML" | grep -q "<table>"; then
  pass "/stores contains <table>"
else
  fail "/stores contains <table>" "tag not found"
fi

HOURS_HTML=$(curl -s "$BASE/stores/hours")
if echo "$HOURS_HTML" | grep -q '<ul class="stores">'; then
  pass "/stores/hours contains <ul>"
else
  fail "/stores/hours contains <ul>" "tag not found"
fi

# ── 6. CSV downloads ────────────────────────────────────────────────────────

echo "── CSV Downloads ──"

for CSV_FILE in inventory.csv employees.csv promotions.csv; do
  BODY=$(curl -s "$BASE/downloads/$CSV_FILE")
  LINE_COUNT=$(echo "$BODY" | wc -l | tr -d ' ')
  if [ "$LINE_COUNT" -ge 15 ]; then
    pass "/downloads/$CSV_FILE has >= 15 lines ($LINE_COUNT)"
  else
    fail "/downloads/$CSV_FILE has >= 15 lines" "got $LINE_COUNT"
  fi
done

# ── 7. Cross-source consistency: product SKUs appear in sales ────────────────

echo "── Consistency ──"
PRODUCTS_JSON=$(curl -s "$BASE/api/products")
SALES_JSON=$(curl -s "$BASE/api/sales")

CONSISTENCY=$(python3 -c "
import json, sys
products = json.loads('''$PRODUCTS_JSON''')
sales = json.loads('''$SALES_JSON''')
product_skus = {p['sku'] for p in products['data']}
sale_skus = {s['product_sku'] for s in sales['results']}
missing = sale_skus - product_skus
if missing:
    print(f'FAIL: sales reference unknown SKUs: {missing}')
    sys.exit(1)
else:
    print(f'OK: all {len(sale_skus)} sale SKUs exist in products')
    sys.exit(0)
")

if [ $? -eq 0 ]; then
  pass "All sale SKUs exist in products"
else
  fail "SKU consistency" "$CONSISTENCY"
fi

# Check reviews SKUs too
REVIEWS_JSON=$(curl -s "$BASE/api/reviews")
CONSISTENCY2=$(python3 -c "
import json, sys
products = json.loads('''$PRODUCTS_JSON''')
reviews = json.loads('''$REVIEWS_JSON''')
product_skus = {p['sku'] for p in products['data']}
review_skus = {r['product_sku'] for r in reviews['reviews']}
missing = review_skus - product_skus
if missing:
    print(f'FAIL: reviews reference unknown SKUs: {missing}')
    sys.exit(1)
else:
    print(f'OK: all {len(review_skus)} review SKUs exist in products')
    sys.exit(0)
")

if [ $? -eq 0 ]; then
  pass "All review SKUs exist in products"
else
  fail "Review SKU consistency" "$CONSISTENCY2"
fi

# ── Summary ──────────────────────────────────────────────────────────────────

echo ""
echo "════════════════════════════════════════════════"
echo "  RESULTS: $PASS passed, $FAIL failed"
echo "════════════════════════════════════════════════"
for R in "${RESULTS[@]}"; do
  echo "  $R"
done
echo ""

if [ "$FAIL" -gt 0 ]; then
  exit 1
fi
