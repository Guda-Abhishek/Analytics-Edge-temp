# processor.py (same processor supporting analyze, getdata, transform)
import sys, json
import pandas as pd
def read_file(path):
    if path.lower().endswith('.csv'): return pd.read_csv(path)
    return pd.read_excel(path)
def analyze(path):
    try:
        df = read_file(path)
    except Exception as e:
        return {'error': str(e)}
    try:
        numeric = df.describe(include='number').to_dict()
    except Exception:
        numeric = {}
    return {'rows': int(len(df)), 'columns': int(len(df.columns)), 'column_names': list(map(str, df.columns)), 'numeric_summary': numeric, 'sample': df.head(100).fillna('').to_dict(orient='records')}
def getdata(path):
    try:
        df = read_file(path)
    except Exception as e:
        return {'error': str(e)}
    return {'data': df.fillna('').to_dict(orient='records')}
def transform(path, spec):
    try:
        df = read_file(path)
    except Exception as e:
        return {'error': str(e)}
    op = spec.get('operation')
    params = spec.get('params', {})
    try:
        if op == 'filter':
            col = params.get('column'); val = params.get('value'); df2 = df[df[col].astype(str).str.contains(str(val), na=False)]
        elif op == 'sort':
            df2 = df.sort_values(by=params.get('column'), ascending=bool(params.get('ascending', True)))
        elif op == 'group':
            by = params.get('by'); agg = params.get('agg'); col = params.get('column')
            if agg == 'sum': df2 = df.groupby(by)[col].sum().reset_index()
            elif agg == 'mean': df2 = df.groupby(by)[col].mean().reset_index()
            elif agg == 'count': df2 = df.groupby(by)[col].count().reset_index()
            else: return {'error': 'Unsupported agg'}
        elif op == 'rename':
            df2 = df.rename(columns=params.get('map', {}))
        elif op == 'scale':
            cols = params.get('columns', []); df2 = df.copy()
            for c in cols:
                mn = df2[c].min(); mx = df2[c].max()
                df2[c] = (df2[c] - mn) / (mx - mn) if mx != mn else 0
        else:
            return {'error': 'Unsupported op'}
    except Exception as e:
        return {'error': str(e)}
    return {'rows': int(len(df2)), 'columns': int(len(df2.columns)), 'column_names': list(map(str, df2.columns)), 'sample': df2.head(500).fillna('').to_dict(orient='records')}
def main():
    if len(sys.argv) < 3:
        print(json.dumps({'error':'missing args'})); return
    action = sys.argv[1]; path = sys.argv[2]
    if action == 'analyze': print(json.dumps(analyze(path)))
    elif action == 'getdata': print(json.dumps(getdata(path)))
    elif action == 'transform':
        raw = sys.stdin.read()
        spec = json.loads(raw) if raw else {}
        print(json.dumps(transform(path, spec)))
    else: print(json.dumps({'error':'unknown action'}))
if __name__ == '__main__': main()
