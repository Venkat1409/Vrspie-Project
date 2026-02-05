Using only the Python ML server (no Node required)
------------------------------------------------
If you don't want to run Node.js, the Flask ML server now serves the UI itself on port 5000 and provides a streaming retrain endpoint.
1) Start the ML server:

```bash
python ml_server.py
```

2) Open http://localhost:5000 — the same UI will load. The retrain button streams logs in real time via Server-Sent Events.
Note: If you run both servers, the Node server will proxy to the ML server for predictions. Running the Flask server alone is sufficient for development and demo purposes.

Security: retrain token
-----------------------
To prevent unauthorized retrains, set an environment variable `RETRAIN_TOKEN` on the host before starting servers. The UI will include this token when requesting retrains.

Example (PowerShell):

```powershell
$env:RETRAIN_TOKEN = 'my-secret-token'
python ml_server.py
```

The same token must be entered in the UI's **Admin Token** field before retraining.

After Node server is running:
 - Open http://localhost:3000
# OEM Parts Finder — Local Server

This project serves the static UI and provides simple API endpoints for VIN identification and parts recommendations. It includes a basic fuzzy VIN predictor (levenshtein) as a lightweight "ML-like" fallback for unknown VINs.

Quick start:

1. Install dependencies

```bash
npm install
```

2. Start server

```bash
npm start
```

3. Open in browser

http://localhost:3000

Notes:
- The current parts selection logic returns parts by symptom. To improve accuracy across more car models, expand `vin_db.json` and `parts_db.json` with more entries and compatibility metadata — then ranking/filtering logic can be added to `server.js`.
- This implementation is intentionally small and easy to extend into a proper ML model (TF.js / Python model) when you provide training data.

ML model (Python) — demo
--------------------------------
This project includes a small demo ML pipeline using TensorFlow (Python).

1) Install Python deps and train the model:

```bash
python -m pip install -r model/requirements.txt
python model/train.py
```

2) Start the ML server (runs on port 5000):

```bash
python ml_server.py
```

3) Start the Node server (as above) — the Node `/api/parts` endpoint will try the ML server first and fall back to `parts_db.json`.

Notes:
- The demo uses a tiny synthetic dataset in `model/dataset.json`. Replace or extend it with real labeled records (VIN/spec -> OEM part) for better results.
- To generate a larger synthetic dataset (used for training), run:

```bash
python model/generate_synthetic.py
```

This writes `model/dataset.json` with ~500 synthetic records by default. After generating, run `python model/train.py` to retrain.

Auto-populate VIN database
-------------------------
To populate `vin_db.json` from the synthetic dataset, run:

```bash
python model/populate_vin_db.py
```

This merges records from `model/dataset.json` into `vin_db.json`, generating VINs when missing and backing up the previous `vin_db.json` as `vin_db.json.bak`.

Free-text engine input and fuzzy matching
----------------------------------------
- The UI now supports free-text engine input with suggestions via a datalist. If an engine value isn't listed, you can type it directly.
- The server uses fuzzy matching (substring and Levenshtein distance) to score `model` and `engine` compatibility, so small variants or typos still match relevant parts.
- After training, `model/model.h5` and `model/encoders.pkl` are written to `model/` and used by `ml_server.py`.

Compatibility ranking
---------------------
When the ML server is unavailable or not used, the Node server ranks parts from `parts_db.json` using compatibility metadata. Each part may include a `compatible` object with `brand`, `model`, `engine`, `yearMin`, and `yearMax`. The server scores matches (brand/model/engine/year) and returns higher-scoring parts first.

To improve accuracy:
- Add more comprehensive `compatible` entries to `parts_db.json` for each OEM part.
- Tune scoring or add additional rules (e.g., partial engine matches, synonyms).

Implemented now (final):
- Metrics history saved to `model/metrics.json` (timestamp, trees, accuracy).
- `/api/metrics` endpoint on both servers to read and display metrics in UI on page load.
- Node server proxies `/api/retrain-stream` SSE from ML server so you can use http://localhost:3000 as the primary UI.
- Training script emits `PROGRESS:<pct>` and `METRIC:accuracy=<value>` messages during training.
- Metrics and progress displayed live during retrain; final metrics shown at top after load.
- Expanded `vin_db.json` with 500 synthetic VIN records (brand/model/year/engine combinations).
- Training logs saved to `logs/train-<timestamp>.log`.
- Basic auth (BASIC_USER/BASIC_PASS) and retrain token (RETRAIN_TOKEN) protection on both servers.

How to enable auth & token (PowerShell example):

```powershell
$env:BASIC_USER = 'admin'
$env:BASIC_PASS = 'secret'
$env:RETRAIN_TOKEN = 'my-secret-token'
python ml_server.py
```

Open http://localhost:5000, enter the Admin Token in the UI, and click retrain. The progress bar and metrics will update live.


