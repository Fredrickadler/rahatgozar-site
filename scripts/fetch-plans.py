#!/usr/bin/env python3
"""Fetch plans from the Connectix seller API and write plans.json (public-safe fields only).

Shows only plans with is_displayed_in_robot == true and is_archived == false,
so toggling a plan's robot visibility in the seller panel updates the site.
Customer price = sell_price if > 0, otherwise price.

Auth: Bearer token from the CONNECTIX_TOKEN environment variable (GitHub Actions secret).
The token is never written to disk or printed.
"""
import json, os, sys, urllib.request

API = os.environ.get("CONNECTIX_API", "https://seller-api.connectix.vip/externel/v1").rstrip("/")
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "plans.json")


def fetch():
    headers = {"Accept": "application/json", "User-Agent": "rahatgozar-site/plans-sync"}
    tok = os.environ.get("CONNECTIX_TOKEN", "").strip()
    if tok:
        headers["Authorization"] = "Bearer " + tok
    req = urllib.request.Request(API + "/plans", headers=headers)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))


def num(v):
    try:
        return float(v or 0)
    except (TypeError, ValueError):
        return 0.0


def clean(p):
    price, sell = num(p.get("price")), num(p.get("sell_price"))
    customer = sell if sell > 0 else price
    traffic = p.get("traffic_amount")
    group = p.get("group") or {}
    return {
        "id": p.get("id"),
        "title": p.get("title"),
        "name_fa": p.get("seller_persian_title") or None,
        "name_en": p.get("seller_english_title") or None,
        "group": group.get("name"),
        "group_fa": group.get("fa_name"),
        "type": p.get("type"),
        "free": (p.get("type") == "Free") or customer <= 0,
        "unlimited": bool(p.get("is_unlimited")),
        "traffic_gb": None if p.get("is_unlimited") or traffic is None else num(traffic),
        "period": p.get("period"),
        "period_unit": p.get("period_unit"),
        "gift_days": p.get("gift_days") or 0,
        "full_period_days": p.get("full_period_days"),
        "devices": p.get("count_of_devices"),
        "price_toman": int(round(customer)),
        "index": p.get("index") if p.get("index") is not None else 0,
    }


def main():
    data = fetch()
    plans = data.get("plans") if isinstance(data, dict) else data
    if not isinstance(plans, list):
        sys.exit("unexpected API response shape")
    vis = [p for p in plans if p.get("is_displayed_in_robot") is True and not p.get("is_archived")]
    out = {
        "source": "connectix-seller-api",
        "currency": "IRT",
        "rule": "is_displayed_in_robot && !is_archived; price = sell_price > 0 ? sell_price : price",
        "plans": sorted((clean(p) for p in vis), key=lambda x: (x["index"], x["title"] or "")),
    }
    text = json.dumps(out, ensure_ascii=False, indent=2) + "\n"
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(text)
    print(f"plans.json: {len(out['plans'])} robot-visible plans (of {len(plans)})")


if __name__ == "__main__":
    main()
