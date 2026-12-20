"""Static server with the GitHub Pages 404 fallback: python3 tests/serve.py [port] [root]"""
import http.server, os, sys
os.chdir(sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def send_error(self, code, message=None, explain=None):
        if code == 404 and os.path.exists('404.html'):
            body=open('404.html','rb').read(); self.send_response(404); self.send_header('Content-Type','text/html'); self.send_header('Content-Length',str(len(body))); self.end_headers(); self.wfile.write(body); return
        super().send_error(code, message, explain)
http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 8811), H).serve_forever()
