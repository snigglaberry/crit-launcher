"""Catch syntax errors that would leave the launcher stuck on its boot screen."""

import shutil
import subprocess
import unittest
from pathlib import Path


class UiStartupTests(unittest.TestCase):
    @unittest.skipUnless(shutil.which("node"), "Node.js is needed for the startup script check")
    def test_complete_page_scripts_parse(self):
        subprocess.run(
            [shutil.which("node"), str(Path(__file__).with_name("startup_page.cjs"))],
            check=True,
        )


if __name__ == "__main__":
    unittest.main()
