"""Linux runtime environment cleanup and AppRun syntax checks."""

import shutil
import subprocess
import unittest
from pathlib import Path
from unittest.mock import patch

from crit_launcher.core import system


class LinuxRuntimeTests(unittest.TestCase):
    def test_clean_child_env_strips_bundled_ca_env_vars(self):
        meipass = "/tmp/_MEI12345"
        env = {
            "SSL_CERT_FILE": f"{meipass}/certifi/cacert.pem",
            "REQUESTS_CA_BUNDLE": f"{meipass}/certifi/cacert.pem",
            "PATH": "/usr/bin:/bin",
        }
        with patch.object(system.sys, "_MEIPASS", meipass, create=True):
            cleaned = system._clean_child_env(env)
        self.assertNotIn("SSL_CERT_FILE", cleaned)
        self.assertNotIn("REQUESTS_CA_BUNDLE", cleaned)
        self.assertEqual(cleaned["PATH"], "/usr/bin:/bin")

    def test_clean_child_env_preserves_external_ca_env_vars(self):
        meipass = "/tmp/_MEI12345"
        env = {
            "SSL_CERT_FILE": "/etc/ssl/certs/ca-certificates.crt",
            "REQUESTS_CA_BUNDLE": "/opt/corp/ca-bundle.pem",
            "PATH": "/usr/bin:/bin",
        }
        with patch.object(system.sys, "_MEIPASS", meipass, create=True):
            cleaned = system._clean_child_env(env)
        self.assertEqual(cleaned["SSL_CERT_FILE"], "/etc/ssl/certs/ca-certificates.crt")
        self.assertEqual(cleaned["REQUESTS_CA_BUNDLE"], "/opt/corp/ca-bundle.pem")

    @unittest.skipUnless(shutil.which("sh"), "sh is required to syntax-check AppRun")
    def test_apprun_posix_syntax(self):
        apprun = Path(__file__).resolve().parent.parent / "packaging" / "linux" / "AppRun"
        result = subprocess.run([shutil.which("sh"), "-n", str(apprun)], check=False, capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, msg=result.stderr)


if __name__ == "__main__":
    unittest.main()
