import json
import os
import random
import string

BASE = os.path.dirname(__file__)
DATA = os.path.join(BASE, 'dataset.json')
VIN_DB = os.path.join(BASE, '..', 'vin_db.json')

def random_vin():
    chars = string.ascii_uppercase + string.digits
    return ''.join(random.choice(chars) for _ in range(17))

def main():
    if not os.path.exists(DATA):
        print('No dataset.json found in model/. Run generate_synthetic.py first or provide dataset.json')
        return
    with open(DATA, 'r', encoding='utf8') as f:
        rows = json.load(f)
    if not isinstance(rows, list):
        print('dataset.json must be a list of records')
        return

    vin_map = {}
    # Read existing vin_db if present
    if os.path.exists(VIN_DB):
        with open(VIN_DB, 'r', encoding='utf8') as f:
            try:
                vin_map = json.load(f)
            except Exception:
                vin_map = {}

    added = 0
    for r in rows:
        brand = r.get('brand')
        model = r.get('model')
        year = r.get('year')
        engine = r.get('engine')
        vin = r.get('vin') or random_vin()
        if vin in vin_map:
            continue
        vin_map[vin] = {
            'brand': brand,
            'model': model,
            'year': year,
            'engine': engine,
            'generation': r.get('generation','')
        }
        added += 1

    # backup (overwrite if exists)
    if os.path.exists(VIN_DB):
        os.replace(VIN_DB, VIN_DB + '.bak')

    with open(VIN_DB, 'w', encoding='utf8') as f:
        json.dump(vin_map, f, indent=2, ensure_ascii=False)

    print(f'Updated {VIN_DB}, added {added} entries (backup created if previous file existed).')

if __name__ == '__main__':
    main()
