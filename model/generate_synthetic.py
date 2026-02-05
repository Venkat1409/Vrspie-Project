import json
import random
import string
import os

BASE = os.path.dirname(__file__)
OUT = os.path.join(BASE, 'dataset.json')

BRANDS = {
    'Maruti Suzuki': ['Swift', 'Dzire', 'Baleno'],
    'Hyundai': ['Creta', 'i20', 'Verna'],
    'Toyota': ['Innova', 'Fortuner'],
    'Tata': ['Nexon', 'Harrier']
}

ENGINES = ['1.2L K12', '1.5 Petrol', '2.5 Diesel', '1.2 Turbo', '1.4 Diesel']
SYMPTOMS = ['engine_misfire', 'poor_mileage', 'hard_start', 'smoke_emission', 'loss_power']
PARTS = [
    ('09482M0062','Spark Plug'),
    ('28113M76M00','Air Filter'),
    ('16546-0H010','Fuel Filter'),
    ('17801-0R010','Oxygen Sensor'),
    ('23300-2A000','Ignition Coil')
]

def random_vin():
    # simple synthetic VIN-like string (not real VIN encoding)
    chars = string.ascii_uppercase + string.digits
    return ''.join(random.choice(chars) for _ in range(17))

def generate(n=200):
    rows = []
    for _ in range(n):
        brand = random.choice(list(BRANDS.keys()))
        model = random.choice(BRANDS[brand])
        engine = random.choice(ENGINES)
        year = random.randint(2010, 2023)
        symptom = random.choice(SYMPTOMS)
        oem, part = random.choice(PARTS)
        rows.append({
            'vin': random_vin(),
            'brand': brand,
            'model': model,
            'year': year,
            'engine': engine,
            'symptom': symptom,
            'part_oem': oem,
            'part_name': part
        })
    with open(OUT, 'w', encoding='utf8') as f:
        json.dump(rows, f, indent=2)
    print(f'Wrote {len(rows)} synthetic records to', OUT)

if __name__ == '__main__':
    generate(500)
