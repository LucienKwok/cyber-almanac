#!/usr/bin/env python3
"""Local preview server with a narrowly scoped weather relay."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, urlencode, urlsplit
from urllib.request import Request, urlopen
import json
import threading
import webbrowser

ROOT = Path(__file__).resolve().parent
ALLOWED = {'latitude', 'longitude', 'daily', 'timezone', 'start_date', 'end_date', 'forecast_days'}

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        url = urlsplit(self.path)
        if url.path in ('/', '/index.html'):
            self.send_bytes(200, 'text/html; charset=utf-8', (ROOT / 'index.html').read_bytes())
            return
        if url.path != '/api/weather':
            self.send_bytes(404, 'text/plain; charset=utf-8', b'Not found')
            return
        params = parse_qs(url.query, keep_blank_values=True)
        if set(params) - ALLOWED or any(len(values) != 1 for values in params.values()):
            self.send_bytes(400, 'application/json', b'{"error":"invalid parameters"}')
            return
        try:
            request = Request('https://api.open-meteo.com/v1/forecast?' + urlencode({key: value[0] for key, value in params.items()}), headers={'User-Agent': 'CyberAlmanac/1.0'})
            with urlopen(request, timeout=18) as response:
                self.send_bytes(response.status, 'application/json', response.read(1024 * 1024))
        except HTTPError as error:
            self.send_bytes(error.code, 'application/json', json.dumps({'error': 'weather provider error'}).encode())
        except (URLError, TimeoutError, OSError):
            self.send_bytes(502, 'application/json', json.dumps({'error': 'weather provider unavailable'}).encode())

    def send_bytes(self, status, kind, data):
        self.send_response(status)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, format, *args):
        pass

if __name__ == '__main__':
    server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
    url = f'http://127.0.0.1:{server.server_port}/index.html'
    print('正在打开赛博黄历：' + url, flush=True)
    print('请保持此窗口打开；结束使用时按 Control+C。', flush=True)
    threading.Timer(0.5, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
