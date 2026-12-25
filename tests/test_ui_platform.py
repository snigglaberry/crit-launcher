"""Platform state and the shared page's supported loader controls."""

import shutil
import subprocess
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, patch

from crit_launcher.app import api_state


class UiPlatformTests(unittest.TestCase):
    def test_state_reports_backend_platform(self):
        runtime = {"running": [], "sessions": {}, "installing": [],
                   "playtime_total": 0, "playtime_days": {}}
        api = SimpleNamespace(_runtime_dict=lambda: runtime)
        for platform in ("win32", "linux"):
            with self.subTest(platform=platform), patch.multiple(
                api_state,
                sys=SimpleNamespace(platform=platform),
                settings_store=Mock(read=Mock(return_value={})),
                accounts_store=Mock(read=Mock(return_value=[])),
                list_instances=Mock(return_value=[]),
                list_custom_instance_icons=Mock(return_value=[]),
                detect_java_for_ui=Mock(return_value=(None, "")),
                total_system_memory_mb=Mock(return_value=8192),
                memory_ceiling_mb=Mock(return_value=7168),
            ):
                state = api_state.AppStateApi._state_dict(api)
                self.assertEqual(state["platform"], platform)

    @unittest.skipUnless(shutil.which("node"), "Node.js is needed for the page workflow check")
    def test_loader_controls_follow_backend_platform(self):
        subprocess.run([shutil.which("node"), str(Path(__file__).with_name("platform_page.cjs"))], check=True)


if __name__ == "__main__":
    unittest.main()
