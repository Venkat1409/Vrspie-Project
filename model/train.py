import os
import json
import pickle
import pandas as pd
from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import RandomForestClassifier
import joblib

DATA_PATH = os.path.join(os.path.dirname(__file__), 'dataset.json')
MODEL_DIR = os.path.join(os.path.dirname(__file__), '..', 'model')

def load_dataset():
    with open(DATA_PATH, 'r', encoding='utf8') as f:
        data = json.load(f)
    return pd.DataFrame(data)

def train():
    df = load_dataset()
    if df.empty:
        print('No data found in', DATA_PATH)
        return

    y_raw = df['part_oem'].astype(str)
    le = LabelEncoder()
    y = le.fit_transform(y_raw)

    feats = df[['brand','model','engine','symptom']].astype(str)
    X = pd.get_dummies(feats)

    feature_columns = X.columns.tolist()

    # Train RandomForest in incremental batches to provide progress updates
    import sys
    total_trees = 100
    # allow override via command-line arg or env var
    if len(sys.argv) > 1:
        try:
            total_trees = int(sys.argv[1])
        except Exception:
            pass
    else:
        try:
            total_trees = int(os.environ.get('TRAIN_TREES', total_trees))
        except Exception:
            pass
    batch = 10
    clf = RandomForestClassifier(n_estimators=0, warm_start=True, random_state=42)
    trained = 0
    os.makedirs(MODEL_DIR, exist_ok=True)
    model_path = os.path.join(MODEL_DIR, 'model.pkl')
    enc_path = os.path.join(MODEL_DIR, 'encoders.pkl')

    while trained < total_trees:
        add = min(batch, total_trees - trained)
        clf.n_estimators = trained + add
        clf.fit(X.values, y)
        trained += add
        pct = int((trained / total_trees) * 100)
        print(f'PROGRESS:{pct}')
        # After each batch, evaluate with cross validation
        from sklearn.model_selection import cross_val_score
        try:
            scores = cross_val_score(clf, X.values, y, cv=3, scoring='accuracy')
            mean_acc = float(scores.mean())
            print(f'METRIC:accuracy={mean_acc:.4f}')
        except Exception:
            pass

    joblib.dump(clf, model_path)
    with open(enc_path, 'wb') as f:
        pickle.dump({'feature_columns': feature_columns, 'part_classes': le.classes_.tolist()}, f)
    # Save final metrics
    metrics = {'timestamp': __import__('datetime').datetime.now().isoformat(), 'trees': total_trees, 'accuracy': float(scores.mean()) if 'scores' in locals() else 0}
    metrics_path = os.path.join(MODEL_DIR, 'metrics.json')
    with open(metrics_path, 'w', encoding='utf8') as f:
        json.dump(metrics, f, indent=2)
    print('Saved model to', model_path)

if __name__ == '__main__':
    train()
