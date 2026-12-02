#!/usr/bin/env python3
"""Rebuild SITE.FOOD in picnics/data.js from the costing sheet's "Picnic boxes" tab.
Usage: python3 tools/sync_boxes.py BOXES_JSON
BOXES_JSON: a list of [box, size, what's in it, suggested price] rows, as read from the sheet."""
import json, re, sys, pathlib
META = {
 "Chicken box": ("chicken", "The Chicken Box", "box", "Wings, kebabs, fillets, samoosas, spring rolls and mini pies"),
 "Beef box": ("beef", "The Beef Box", "box", "Sliders, samoosas, sausage rolls, frikkadels, vetkoek and salami"),
 "Vegetarian box": ("veg", "The Garden Box", "box", "Vegetarian: samoosas, pizza bites, mini quiches and more"),
 "Mixed savoury box (chicken, beef & veg)": ("mixed", "The Mixed Box", "box", "A bit of everything: chicken, beef and vegetarian bites"),
 "Sweet box": ("sweet", "The Sweet Box", "box", "Cupcakes, brownies, koeksisters, custard tarts and more"),
 "Sweet & savoury box": ("sweetsavoury", "The Sweet & Savoury Box", "box", "Wings, samoosas and spring rolls, with cupcakes, brownies and koeksisters"),
 "Breakfast box": ("breakfast", "The Breakfast Box", "box", "Croissants, scones, muffins, Danish pastries, jam and fresh fruit"),
 "Fruit platter": ("fruit", "Fresh Fruit Platter", "platter", "Strawberries, grapes, blueberries, raspberries and cherries"),
 "Cheese platter": ("cheese", "Cheese Platter", "platter", "Cheeses, cured meats, crackers, grapes and dips"),
 "Biltong platter": ("biltong", "Biltong Platter", "platter", "Biltong, droëwors and snapsticks, with cheese, crackers and grapes"),
}
SIZE = {"Small": "S", "Medium": "M", "Large": "L"}
rows = json.load(open(sys.argv[1]))
boxes = {}
for box, size, desc, price in rows:
    bid, name, kind, blurb = META[box]
    items = [x.strip() for x in re.split(r";\s*plus .*$", desc)[0].split(";") if x.strip()]
    b = boxes.setdefault(bid, {"id": bid, "name": name, "kind": kind, "blurb": blurb, "sizes": {}})
    b["sizes"][SIZE[size]] = {"price": int(price), "items": items}
food = {"noticeHours": 48, "drinkNote": "Comes with a 1.5L drink of your choice (juice, still or sparkling water) for every 2 guests",
        "sizes": [{"id": "S", "label": "Small", "guests": 2}, {"id": "M", "label": "Medium", "guests": 4}, {"id": "L", "label": "Large", "guests": 6}],
        "boxes": list(boxes.values())}
p = pathlib.Path(__file__).resolve().parent.parent / "picnics" / "data.js"
s = p.read_text()
start = s.index('"FOOD":')
i = s.index("{", start); depth = 0
for j in range(i, len(s)):
    if s[j] == "{": depth += 1
    elif s[j] == "}":
        depth -= 1
        if depth == 0: break
s = s[:i] + json.dumps(food, indent=1, ensure_ascii=False) + s[j+1:]
p.write_text(s)
print("FOOD updated:", len(food["boxes"]), "boxes")
