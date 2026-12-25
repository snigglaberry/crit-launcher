"""Real TLS handshakes with a public localhost test key; no network or OpenSSL CLI needed."""

import hashlib
import ssl
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from unittest.mock import patch

from crit_launcher.core import http


# Self-signed localhost CA and test key, valid from 2020 to 2120. Never trusted by the app.
CERTIFICATE = Path(__file__).parent / "fixtures/http_localhost.txt"
MOD_BYTES = b"verified test mod"


class DownloadHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/redirect":
            self.send_response(302)
            self.send_header("Location", f"https://localhost:{self.server.tls_port}/mod.jar")
            self.end_headers()
            return
        data = b'{"verified": true}' if self.path == "/json" else MOD_BYTES
        self.send_response(200)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *_):
        pass


class HttpCertificateTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        tls.load_cert_chain(str(CERTIFICATE))
        cls.https = ThreadingHTTPServer(("127.0.0.1", 0), DownloadHandler)
        cls.https.socket = tls.wrap_socket(cls.https.socket, server_side=True)
        cls.redirect = ThreadingHTTPServer(("127.0.0.1", 0), DownloadHandler)
        cls.redirect.tls_port = cls.https.server_port
        cls.threads = []
        for server in (cls.https, cls.redirect):
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            cls.threads.append(thread)
        cls.url = f"https://localhost:{cls.https.server_port}"

    @classmethod
    def tearDownClass(cls):
        for server in (cls.https, cls.redirect):
            server.shutdown()
            server.server_close()
        for thread in cls.threads:
            thread.join(timeout=5)

    def setUp(self):
        http._https_context.cache_clear()
        self.addCleanup(http._https_context.cache_clear)
        self.enterContext(patch.object(ssl.SSLContext, "load_default_certs", return_value=None))
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.destination = Path(temporary.name) / "mod.jar"

    def use_bundled_test_ca(self):
        self.enterContext(patch.object(http.certifi, "where", return_value=str(CERTIFICATE)))

    def test_download_and_api_work_without_system_roots(self):
        self.use_bundled_test_ca()
        # Reproduce the original failure before exercising the launcher's CA bundle.
        with self.assertRaises(urllib.error.URLError) as failure:
            urllib.request.urlopen(self.url, timeout=2, context=ssl.create_default_context())
        self.assertIsInstance(failure.exception.reason, ssl.SSLCertVerificationError)

        self.assertEqual(http.http_get_json(self.url + "/json", retries=0), {"verified": True})
        http.http_download(self.url + "/mod.jar", self.destination,
                           expected_sha1=hashlib.sha1(MOD_BYTES).hexdigest())
        self.assertEqual(self.destination.read_bytes(), MOD_BYTES)

    def test_preserves_system_and_custom_roots(self):
        def load_system_roots(context, purpose=ssl.Purpose.SERVER_AUTH):
            context.load_verify_locations(cafile=str(CERTIFICATE))

        # The private test CA is absent from Mozilla's bundle and only trusted by the OS here.
        with patch.object(ssl.SSLContext, "load_default_certs", load_system_roots):
            self.assertEqual(http.http_get_bytes(self.url), MOD_BYTES)

    def test_rejects_untrusted_server_without_replacing_existing_mod(self):
        self.destination.write_bytes(b"existing mod")
        with self.assertRaises(urllib.error.URLError) as failure:
            http.http_download(self.url + "/mod.jar", self.destination)
        self.assertIsInstance(failure.exception.reason, ssl.SSLCertVerificationError)
        self.assertEqual(self.destination.read_bytes(), b"existing mod")
        self.assertFalse(self.destination.with_suffix(".jar.part").exists())

    def test_rejects_wrong_hostname(self):
        self.use_bundled_test_ca()
        with self.assertRaises(urllib.error.URLError) as failure:
            http.http_get_bytes(f"https://127.0.0.1:{self.https.server_port}")
        self.assertIsInstance(failure.exception.reason, ssl.SSLCertVerificationError)
        self.assertEqual(failure.exception.reason.verify_code, 64)  # IP address mismatch

    def test_http_redirect_uses_bundled_roots(self):
        self.use_bundled_test_ca()
        url = f"http://127.0.0.1:{self.redirect.server_port}/redirect"
        http.http_download(url, self.destination)
        self.assertEqual(self.destination.read_bytes(), MOD_BYTES)
