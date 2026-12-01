"""Copy food prices from the "Food menu costing" sheet into picnics/data.js.

Usage:
  python3 tools/sync_food.py EXPORT_FILE SWEET GRAZING DELUXE

EXPORT_FILE holds the text of Tiers!A13 in the costing sheet
("Section~Website name~Price|Section~Website name~Price|...").
SWEET, GRAZING and DELUXE are the menu prices from Tiers!B7:B9.
Drinks are priced per bottle, one bottle for every 2 guests.
"""
import json, re, sys
from pathlib import Path

ORDER = ["Chicken", "Beef, lamb & seafood", "Mixed platters", "Vegetarian bites", "Cheese & dips",
         "Pastries", "Sweet treats", "Fruit", "Drinks"]
FIRST = {"Chicken": ["Smoky BBQ chicken wings", "BBQ chicken mini kebabs"]}

def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

def main(export, sweet, grazing, deluxe):
    data = Path(__file__).resolve().parent.parent / "picnics" / "data.js"
    text = data.read_text()
    groups = {}
    for part in Path(export).read_text().strip().split("|"):
        section, name, price = part.split("~")
        item = {"id": slug(name), "name": name, "price": int(round(float(price)))}
        if section == "Drinks":
            item["perBottle"] = 2
        groups.setdefault(section, []).append(item)
    for sec, first in FIRST.items():
        if sec in groups:
            groups[sec].sort(key=lambda i: first.index(i["name"]) if i["name"] in first else len(first))
    names = ORDER + [g for g in groups if g not in ORDER]
    out = [{"group": g, "items": groups[g]} for g in names if g in groups]

    start = text.index(' "FOOD": ')
    end = text.index(',\n "TOUCHES": ')
    food = json.loads(text[start + len(' "FOOD": '):end])
    food["groups"] = out
    for tier, price in zip(food["tiers"], (sweet, grazing, deluxe)):
        tier["price"] = int(price)
    text = text[:start] + ' "FOOD": ' + json.dumps(food, indent=1, ensure_ascii=False) + text[end:]
    data.write_text(text)
    print(f"{sum(len(g['items']) for g in out)} items in {len(out)} sections; menus R{sweet} / R{grazing} / R{deluxe}")

if __name__ == "__main__":
    main(*sys.argv[1:5])
