"""V-alk · API en Vercel (Python) sobre Supabase. Misma interfaz que server.py:
GET /api/data[?since=N], POST /api/users, POST /api/orders con {upsert:[], delete:[]}."""
import json
import os
import urllib.request
import urllib.error
import urllib.parse
from http.server import BaseHTTPRequestHandler

URL = os.environ.get('SUPABASE_URL', '').rstrip('/')
KEY = os.environ.get('SUPABASE_SERVICE_ROLE_KEY', '')
# colección -> (tabla, columna clave)
COLLECTIONS = {'users': ('valk_users', 'email'), 'orders': ('valk_orders', 'order')}
MAX_BODY = 2 * 1024 * 1024


def sb(method, path, body=None, prefer=None):
    headers = {'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json'}
    if prefer:
        headers['Prefer'] = prefer
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(URL + '/rest/v1/' + path, data=data, method=method, headers=headers)
    with urllib.request.urlopen(req, timeout=15) as r:
        raw = r.read()
        return json.loads(raw) if raw else None


def version():
    return sb('GET', 'valk_meta?select=version&id=eq.1')[0]['version']


class handler(BaseHTTPRequestHandler):
    def _json(self, data, status=200):
        body = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _path(self):
        return urllib.parse.urlparse(self.path)

    def do_GET(self):
        try:
            if not URL or not KEY:
                return self._json({'error': 'Falta configurar Supabase'}, 500)
            if self._path().path.rstrip('/') != '/api/data':
                return self._json({'error': 'No encontrado'}, 404)
            since = urllib.parse.parse_qs(self._path().query).get('since', [None])[0]
            v = version()
            if since is not None and since.isdigit() and int(since) == v:
                self.send_response(204)
                self.send_header('Cache-Control', 'no-store')
                self.end_headers()
                return
            out = {'version': v}
            for name, (table, _) in COLLECTIONS.items():
                rows = sb('GET', table + '?select=data&order=created_at.asc')
                out[name] = [r['data'] for r in rows]
            return self._json(out)
        except Exception as e:
            return self._json({'error': 'Error del servidor', 'detail': str(e)[:200]}, 500)

    def do_POST(self):
        try:
            if not URL or not KEY:
                return self._json({'error': 'Falta configurar Supabase'}, 500)
            name = self._path().path.rstrip('/')[len('/api/'):]
            if name not in COLLECTIONS:
                return self._json({'error': 'No encontrado'}, 404)
            length = int(self.headers.get('Content-Length') or 0)
            if length <= 0 or length > MAX_BODY:
                return self._json({'error': 'Tamaño no válido'}, 400)
            try:
                payload = json.loads(self.rfile.read(length).decode('utf-8'))
                upsert = payload.get('upsert') or []
                delete = payload.get('delete') or []
                assert isinstance(upsert, list) and isinstance(delete, list)
            except (ValueError, AssertionError, AttributeError):
                return self._json({'error': 'JSON no válido'}, 400)
            table, key = COLLECTIONS[name]
            rows = [{key: i[key], 'data': i} for i in upsert
                    if isinstance(i, dict) and isinstance(i.get(key), str) and i[key]]
            if rows:
                sb('POST', f'{table}?on_conflict={urllib.parse.quote(key)}', rows,
                   'resolution=merge-duplicates,return=minimal')
            ids = [d for d in delete if isinstance(d, str)]
            if ids:
                quoted = ','.join('"' + d.replace('"', '') + '"' for d in ids)
                sb('DELETE', f'{table}?{urllib.parse.quote(key)}=in.({urllib.parse.quote(quoted)})')
            v = sb('POST', 'rpc/valk_bump', {})
            return self._json({'version': v})
        except Exception as e:
            return self._json({'error': 'Error del servidor', 'detail': str(e)[:200]}, 500)
