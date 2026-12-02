#!/usr/bin/env python3
"""
V-alk · Servidor local de PRUEBAS
---------------------------------
Sirve el sitio y guarda cuentas y pedidos en un archivo JSON compartido, para que
la tienda y el panel administrativo vean los mismos datos desde cualquier
navegador del equipo o desde celulares en la misma red WiFi.

Uso:   python3 server.py            (puerto 8765)
       python3 server.py 9000       (otro puerto)

Solo para pruebas: no tiene autenticación ni cifrado. No exponer a internet.
Se reemplaza por la base de datos real más adelante.
"""
import json
import os
import socket
import sys
import threading
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

ROOT = os.path.dirname(os.path.abspath(__file__))
DB_DIR = os.path.join(ROOT, '.datos-pruebas')
DB_FILE = os.path.join(DB_DIR, 'db.json')
# Colecciones compartidas y el campo que identifica cada registro
COLLECTIONS = {'users': 'email', 'orders': 'order'}
MAX_BODY = 2 * 1024 * 1024  # 2 MB

lock = threading.Lock()


def load_db():
    try:
        with open(DB_FILE, encoding='utf-8') as f:
            db = json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        db = {}
    db.setdefault('version', 0)
    for name in COLLECTIONS:
        db.setdefault(name, {})
    return db


def save_db(db):
    os.makedirs(DB_DIR, exist_ok=True)
    tmp = DB_FILE + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(db, f, ensure_ascii=False, indent=1)
    os.replace(tmp, DB_FILE)  # escritura atómica


DB = load_db()


def snapshot():
    """Colecciones como listas (orden de creación), igual que las guarda la tienda."""
    return {'version': DB['version'], **{name: list(DB[name].values()) for name in COLLECTIONS}}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    # --- utilidades ---
    def send_json(self, data, status=HTTPStatus.OK):
        body = json.dumps(data, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        # Sin caché para que los cambios del sitio se vean al recargar
        if not self.path.startswith('/api/'):
            self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def log_message(self, fmt, *args):
        if self.path.startswith('/api/data'):
            return  # el sondeo periódico no ensucia la consola
        super().log_message(fmt, *args)

    # --- archivos estáticos: nunca servir la base de datos ni archivos ocultos/del servidor ---
    def do_GET(self):
        path = urlparse(self.path).path
        if path == '/api/data':
            return self.api_get()
        parts = [p for p in path.split('/') if p]
        if any(p.startswith('.') for p in parts) or path.endswith('.py'):
            return self.send_error(HTTPStatus.NOT_FOUND)
        return super().do_GET()

    def do_HEAD(self):
        return self.send_error(HTTPStatus.METHOD_NOT_ALLOWED)

    def do_POST(self):
        path = urlparse(self.path).path
        name = path[len('/api/'):] if path.startswith('/api/') else ''
        if name not in COLLECTIONS:
            return self.send_error(HTTPStatus.NOT_FOUND)
        length = int(self.headers.get('Content-Length') or 0)
        if length <= 0 or length > MAX_BODY:
            return self.send_json({'error': 'Tamaño no válido'}, HTTPStatus.BAD_REQUEST)
        try:
            payload = json.loads(self.rfile.read(length).decode('utf-8'))
            upsert = payload.get('upsert') or []
            delete = payload.get('delete') or []
            assert isinstance(upsert, list) and isinstance(delete, list)
        except (ValueError, AssertionError, AttributeError):
            return self.send_json({'error': 'JSON no válido'}, HTTPStatus.BAD_REQUEST)

        key = COLLECTIONS[name]
        with lock:
            coll = DB[name]
            for item in upsert:
                if isinstance(item, dict) and isinstance(item.get(key), str) and item[key]:
                    coll[item[key]] = item
            for item_id in delete:
                if isinstance(item_id, str):
                    coll.pop(item_id, None)
            DB['version'] += 1
            save_db(DB)
            version = DB['version']
        return self.send_json({'version': version})

    # GET /api/data[?since=N] → 204 si no hay cambios desde la versión N
    def api_get(self):
        qs = parse_qs(urlparse(self.path).query)
        with lock:
            since = qs.get('since', [None])[0]
            if since is not None and since.isdigit() and int(since) == DB['version']:
                self.send_response(HTTPStatus.NO_CONTENT)
                self.send_header('Cache-Control', 'no-store')
                self.end_headers()
                return
            data = snapshot()
        return self.send_json(data)


def lan_ip():
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(('10.255.255.255', 1))
            return s.getsockname()[0]
    except OSError:
        return None


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    server = ThreadingHTTPServer(('0.0.0.0', port), Handler)
    ip = lan_ip()
    print('\n  V-alk · servidor de pruebas')
    print(f'  En este equipo:        http://localhost:{port}')
    if ip:
        print(f'  Otros equipos / WiFi:  http://{ip}:{port}')
    print(f'  Panel administrativo:  http://localhost:{port}/admin.html')
    print(f'  Datos compartidos en:  {DB_FILE}')
    print('  Ctrl+C para detener\n')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\n  Servidor detenido.')
