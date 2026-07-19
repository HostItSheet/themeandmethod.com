#!/usr/bin/env python3
"""Refresh the public product catalogue from Etsy Open API v3.

Required environment variables:
  ETSY_API_KEY  Etsy keystring and shared secret in Etsy's x-api-key format.
  ETSY_SHOP_ID  Numeric Etsy shop ID.
"""

from __future__ import annotations

import json
import os
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
CATALOGUE = ROOT / "products.json"
API_ROOT = "https://openapi.etsy.com/v3/application"


def api_get(path: str) -> dict:
    api_key = os.environ.get("ETSY_API_KEY")
    if not api_key:
        raise RuntimeError("ETSY_API_KEY is required")
    request = urllib.request.Request(
        f"{API_ROOT}{path}",
        headers={"x-api-key": api_key, "Accept": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=45) as response:
        return json.load(response)


def first_image(listing: dict) -> str | None:
    images = listing.get("images") or listing.get("Images") or []
    if not images:
        return None
    image = sorted(images, key=lambda item: item.get("rank", 999))[0]
    return image.get("url_fullxfull") or image.get("url_570xN") or image.get("url_300x300")


def main() -> int:
    shop_id = os.environ.get("ETSY_SHOP_ID")
    if not shop_id or not shop_id.isdigit():
        raise RuntimeError("ETSY_SHOP_ID must be a numeric shop ID")

    current = json.loads(CATALOGUE.read_text(encoding="utf-8"))
    curated = {int(item["id"]): item for item in current.get("products", [])}
    payload = api_get(f"/shops/{shop_id}/listings/active?limit=100&includes=Images")
    listings = payload.get("results", [])
    if not listings:
        raise RuntimeError("Etsy returned no active listings; catalogue was not changed")

    products = []
    for listing in listings:
        listing_id = int(listing["listing_id"])
        existing = curated.get(listing_id, {})
        image = first_image(listing) or existing.get("image")
        if not image:
            print(f"Skipping {listing_id}: no image", file=sys.stderr)
            continue
        products.append(
            {
                "id": listing_id,
                "name": existing.get("name") or listing.get("title", "Etsy product"),
                "description": existing.get("description") or "A thoughtfully designed digital tool for everyday clarity.",
                "url": listing.get("url") or f"https://www.etsy.com/listing/{listing_id}",
                "image": image,
                "categories": existing.get("categories", ["planning"]),
                "label": existing.get("label", "Digital tool"),
                "theme": existing.get("theme", "Practical"),
                "format": existing.get("format", "Digital download"),
            }
        )

    output = {
        "shop": "ThemeAndMethod",
        "synced_at": datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z"),
        "products": products,
    }
    CATALOGUE.write_text(json.dumps(output, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Synced {len(products)} active listings")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
