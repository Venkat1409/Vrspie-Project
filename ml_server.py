from flask import Flask, request, jsonify, send_from_directory, Response, stream_with_context
import json, pickle, os, subprocess
import numpy as np
import pandas as pd
import datetime
from functools import wraps
import base64
import logging

logging.basicConfig(level=logging.INFO)

app = Flask(__name__)

BASE = os.path.dirname(__file__)
VIN_DB = json.load(open(os.path.join(BASE, 'vin_db.json'), 'r', encoding='utf8'))
PARTS_DB = json.load(open(os.path.join(BASE, 'parts_db.json'), 'r', encoding='utf8'))

# Load model and encoders
MODEL_DIR = os.path.join(BASE, 'model')
MODEL_PATH = os.path.join(MODEL_DIR, 'model.h5')
ENC_PATH = os.path.join(MODEL_DIR, 'encoders.pkl')

model = None
enc = None
try:
    from tensorflow.keras.models import load_model
    model = load_model(MODEL_PATH)
    with open(ENC_PATH, 'rb') as f:
        enc = pickle.load(f)
except Exception:
    model = None
    enc = None


# Serve static files (UI) from project root
@app.route('/')
def index():
    # Basic auth for UI if configured
    auth_user = os.environ.get('BASIC_USER')
    auth_pass = os.environ.get('BASIC_PASS')
    if auth_user and auth_pass:
        auth = request.authorization
        if not auth or auth.username != auth_user or auth.password != auth_pass:
            return Response('Login required', 401, {'WWW-Authenticate':'Basic realm="Login"'})
    return send_from_directory(BASE, 'index.html')

@app.route('/<path:filename>')
def static_files(filename):
    # allow serving app.js, style.css and json files
    return send_from_directory(BASE, filename)


def stream_subprocess(cmd):
    # open rotating log file
    logs_dir = os.path.join(BASE, 'logs')
    os.makedirs(logs_dir, exist_ok=True)
    ts = datetime.datetime.now().strftime('%Y%m%d-%H%M%S')
    log_path = os.path.join(logs_dir, f'train-{ts}.log')
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, cwd=BASE, shell=False, text=True)
    f = open(log_path, 'w', encoding='utf8')
    try:
        for line in proc.stdout:
            f.write(line)
            f.flush()
            yield line
    finally:
        proc.stdout.close()
        proc.wait()
        f.close()

@app.route('/ml/retrain-stream')
def retrain_stream():
    # Server-Sent Events stream of training output
    token = request.args.get('token', '')
    expected = os.environ.get('RETRAIN_TOKEN')
    if expected and token != expected:
        return Response('Forbidden', status=403)

    trees_arg = request.args.get('trees')
    try:
        trees_arg = int(trees_arg) if trees_arg else None
    except Exception:
        trees_arg = None

    def event_stream():
        cmd = ['python', os.path.join('model', 'train.py')]
        if trees_arg:
            cmd.append(str(trees_arg))
        for line in stream_subprocess(cmd):
            text = line.rstrip('\n')
            # If train.py emits PROGRESS:xx lines, send as progress events
            if text.startswith('PROGRESS:'):
                pct = text.split(':', 1)[1]
                yield f"event: progress\ndata: {pct}\n\n"
            else:
                # If metrics line, emit as metric event
                if text.startswith('METRIC:'):
                    metric = text.split(':',1)[1]
                    yield f"event: metric\ndata: {metric}\n\n"
                else:
                    yield f"data: {text.replace('\n','\\n')}\n\n"
        yield 'event: done\ndata: TRAINING_COMPLETE\n\n'

    return Response(stream_with_context(event_stream()), mimetype='text/event-stream')

def featurize(vehicle, symptom):
    # create same one-hot columns as training
    feat = pd.DataFrame([{
        'brand': vehicle.get('brand',''),
        'model': vehicle.get('model',''),
        'engine': vehicle.get('engine',''),
        'symptom': symptom
    }])
    X = pd.get_dummies(feat)
    if enc is None:
        return None
    X = X.reindex(columns=enc['feature_columns'], fill_value=0)
    return X.values

@app.route('/api/metrics', methods=['GET'])
def get_metrics():
    metrics_path = os.path.join(MODEL_DIR, 'metrics.json')
    if os.path.exists(metrics_path):
        with open(metrics_path, 'r', encoding='utf8') as f:
            return jsonify(json.load(f))
    return jsonify({'error': 'No metrics found'}), 404

# Get all brands and their models with engines
@app.route('/api/brands', methods=['GET'])
def get_brands():
    brand_map = {}
    for vin, vehicle in VIN_DB.items():
        if not vehicle or not vehicle.get('brand'):
            continue
        brand = vehicle['brand']
        model = vehicle.get('model', 'Unknown')
        engine = vehicle.get('engine', 'Unknown')
        
        if brand not in brand_map:
            brand_map[brand] = {}
        if model not in brand_map[brand]:
            brand_map[brand][model] = set()
        brand_map[brand][model].add(engine)
    
    # Convert sets to sorted lists
    result = {}
    for brand in sorted(brand_map.keys()):
        result[brand] = {}
        for model in sorted(brand_map[brand].keys()):
            result[brand][model] = sorted(list(brand_map[brand][model]))
    
    return jsonify(result)

# Get years for a brand+model combination
@app.route('/api/vehicle-years', methods=['POST'])
def get_vehicle_years():
    data = request.get_json() or {}
    brand = data.get('brand')
    model = data.get('model')
    
    years = set()
    for vin, vehicle in VIN_DB.items():
        if vehicle and vehicle.get('brand') == brand and vehicle.get('model') == model:
            if vehicle.get('year'):
                years.add(vehicle['year'])
    
    return jsonify(sorted(list(years), reverse=True))

# Get engines for a brand+model+year combination
@app.route('/api/vehicle-engines', methods=['POST'])
def get_vehicle_engines():
    data = request.get_json() or {}
    brand = data.get('brand')
    model = data.get('model')
    year = data.get('year')
    
    engines = set()
    for vin, vehicle in VIN_DB.items():
        if vehicle and vehicle.get('brand') == brand and vehicle.get('model') == model and vehicle.get('year') == year:
            if vehicle.get('engine'):
                engines.add(vehicle['engine'])
    
    return jsonify(sorted(list(engines)))

# Get symptoms for a vehicle
@app.route('/api/symptoms', methods=['GET'])
def get_symptoms():
    symptoms = list(PARTS_DB.keys())
    
    result = []
    for symptom in sorted(symptoms):
        # Convert snake_case to readable name
        name = symptom.replace('_', ' ').title()
        result.append({'id': symptom, 'name': name})
    return jsonify(result)

# Identify vehicle from VIN
@app.route('/api/identify', methods=['POST'])
def identify_vehicle():
    data = request.get_json() or {}
    vin = data.get('vin', '').upper().strip()
    
    if not vin:
        return jsonify({'error': 'VIN required'}), 400
    
    vehicle = VIN_DB.get(vin)
    if vehicle:
        return jsonify({'vehicle': vehicle, 'predicted': False})
    
    # Fallback: try to find a vehicle with partial VIN match
    for v_vin, v_data in VIN_DB.items():
        if vin in v_vin or v_vin in vin:
            return jsonify({'vehicle': v_data, 'predicted': True})
    
    return jsonify({'error': 'Vehicle not found', 'vehicle': None}), 404

# Get parts for a vehicle+symptom combination
@app.route('/api/parts', methods=['POST'])
def get_parts():
    data = request.get_json() or {}
    vin = data.get('vin', '').upper().strip()
    symptom = data.get('symptom', '').lower()
    vehicle = data.get('vehicle')
    category = data.get('category', '')
    
    # Get parts for this symptom from PARTS_DB
    if symptom not in PARTS_DB:
        return jsonify([])
    
    parts_list = PARTS_DB[symptom]
    
    # Filter by category if provided
    if category:
        parts_list = [p for p in parts_list if p.get('category', '').lower() == category.lower()]
    
    # Add match score and format response
    for part in parts_list:
        if 'score' not in part:
            part['score'] = '95%'
        # Ensure all required fields are present
        part['oem'] = part.get('oem', 'N/A')
        part['part'] = part.get('part', 'N/A')
        part['reason'] = part.get('reason', '')
        part['mrp'] = part.get('mrp', 'Contact us')
    
    return jsonify(parts_list[:10])  # Return top 10 parts

@app.route('/ml/predict', methods=['POST'])
def predict():
    data = request.get_json() or {}
    vin = data.get('vin')
    symptom = data.get('symptom')
    if not vin or not symptom:
        return jsonify({'error':'missing vin or symptom'}), 400
    vehicle = VIN_DB.get(vin)
    if vehicle is None:
        # fallback: choose first vehicle in DB
        vehicle = list(VIN_DB.values())[0]

    if model is None or enc is None:
        # fallback: return parts_db entries for symptom
        parts = PARTS_DB.get(symptom, [])
        return jsonify(parts)

    # X = featurize(vehicle, symptom)
    # if X is None:
    #     return jsonify([])
    # probs = model.predict(X)[0]
    # top_idx = np.argsort(probs)[::-1][:5]

    results = []
    # for i in top_idx:
    #     oem = enc['part_classes'][i]
    #     # look up details from parts DB
    #     found = None
    #     for s, parts in PARTS_DB.items():
    #         for p in parts:
    #             if p.get('oem') == oem:
    #                 found = p; break
    #         if found: break
    #     if not found:
    #         found = {'oem': oem, 'part':'Unknown', 'reason':'', 'mrp': ''}
    #     results.append({'oem': found['oem'], 'part': found['part'], 'reason': found.get('reason',''), 'mrp': found.get('mrp',''), 'score': float(probs[i])})
    return jsonify(results)

if __name__ == '__main__':
    app.run(port=5000, debug=True)
