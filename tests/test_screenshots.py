"""Screenshot copying and deletion stay scoped to the selected instance image."""

import base64
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

from crit_launcher.instances import api_screenshots


class ScreenshotTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.game = self.root / "game"
        self.folder = self.game / "screenshots"
        self.folder.mkdir(parents=True)
        self.image = self.folder / "capture.png"
        self.image.write_bytes(b"\x89PNG\r\n\x1a\npreview image")
        self.api = api_screenshots.ScreenshotsApi()
        self.api._window = Mock()
        for name, value in (("read_instance_meta", {"name": "Test"}), ("instance_game_dir", self.game)):
            mock = patch.object(api_screenshots, name, return_value=value)
            mock.start()
            self.addCleanup(mock.stop)
        mock = patch.object(api_screenshots, "copy_image")
        self.copy_image = mock.start()
        self.addCleanup(mock.stop)

    def test_listing_includes_metadata_and_only_images(self):
        (self.folder / "notes.txt").write_text("keep")
        (self.folder / "directory.png").mkdir()
        result = self.api.get_instance_screenshots("Test")
        self.assertTrue(result["success"])
        self.assertEqual([shot["file"] for shot in result["screenshots"]], ["capture.png"])
        self.assertEqual(result["screenshots"][0]["size"], self.image.stat().st_size)

    def test_preview_returns_image_bytes(self):
        result = self.api.get_screenshot_image("Test", "capture.png")
        self.assertTrue(result["success"])
        self.assertEqual(base64.b64decode(result["image"].split(",", 1)[1]), self.image.read_bytes())

    def test_delete_removes_only_selected_image(self):
        other = self.folder / "other.jpg"
        other.write_bytes(b"other")
        self.assertTrue(self.api.delete_screenshot("Test", "capture.png")["success"])
        self.assertFalse(self.image.exists())
        self.assertEqual(other.read_bytes(), b"other")
        self.assertFalse(self.api.delete_screenshot("Test", "capture.png")["success"])

    def test_invalid_paths_cannot_be_read_copied_or_deleted(self):
        outside = self.game / "outside.png"
        outside.write_bytes(b"outside")
        for filename in ("../outside.png", "..\\outside.png", str(outside), "C:outside.png", "capture.png:extra", "notes.txt", "", None):
            for method in (self.api.get_screenshot_image, self.api.copy_screenshot, self.api.delete_screenshot):
                with self.subTest(filename=filename, method=method.__name__):
                    self.assertFalse(method("Test", filename)["success"])
        self.copy_image.assert_not_called()
        self.assertEqual(outside.read_bytes(), b"outside")
        self.assertTrue(self.image.exists())

    def test_unknown_instance_cannot_access_images(self):
        with patch.object(api_screenshots, "read_instance_meta", return_value=None):
            for method in (self.api.get_screenshot_image, self.api.copy_screenshot, self.api.delete_screenshot):
                self.assertFalse(method("Missing", "capture.png")["success"])
            self.assertFalse(self.api.open_screenshots_folder("Missing")["success"])
        self.assertTrue(self.image.exists())

    def test_symlink_cannot_target_another_file(self):
        outside = self.game / "outside.png"
        outside.write_bytes(b"outside")
        link = self.folder / "link.png"
        try:
            link.symlink_to(outside)
        except OSError:
            self.skipTest("Creating symlinks requires permission on this platform")
        self.assertFalse(self.api.get_screenshot_image("Test", "link.png")["success"])
        self.assertFalse(self.api.delete_screenshot("Test", "link.png")["success"])
        self.assertNotIn("link.png", [shot["file"] for shot in self.api.get_instance_screenshots("Test")["screenshots"]])
        self.assertEqual(outside.read_bytes(), b"outside")

    def test_copy_targets_image_and_preserves_source(self):
        original = self.image.read_bytes()
        self.assertTrue(self.api.copy_screenshot("Test", "capture.png")["success"])
        self.copy_image.assert_called_once_with(self.image)
        self.assertEqual(self.image.read_bytes(), original)

    def test_busy_clipboard_reports_retry_message(self):
        self.copy_image.side_effect = OSError("The clipboard is busy. Try copying again.")
        result = self.api.copy_screenshot("Test", "capture.png")
        self.assertFalse(result["success"])
        self.assertIn("Try copying again", result["error"])
        self.assertTrue(self.image.exists())

    def test_delete_permission_error_is_reported(self):
        with patch.object(Path, "unlink", side_effect=PermissionError), patch.object(api_screenshots, "log_exception"):
            result = self.api.delete_screenshot("Test", "capture.png")
        self.assertFalse(result["success"])
        self.assertTrue(self.image.exists())

    def test_open_folder_targets_screenshots(self):
        with patch.object(api_screenshots, "open_in_file_manager") as open_folder:
            self.assertTrue(self.api.open_screenshots_folder("Test")["success"])
        open_folder.assert_called_once_with(self.folder)


if __name__ == "__main__":
    unittest.main()
