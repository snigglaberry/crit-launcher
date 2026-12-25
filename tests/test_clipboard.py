"""Clipboard payload formats and allocation ownership without changing the real clipboard."""

import io
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

from PIL import Image

from crit_launcher.core import clipboard


class ClipboardTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.path = Path(temp.name) / "capture.jpg"
        Image.new("RGB", (3, 2), "yellow").save(self.path)

    def test_windows_payload_is_dib_without_bitmap_file_header(self):
        with patch.object(clipboard.sys, "platform", "win32"), patch.object(clipboard, "_windows_image") as copy:
            clipboard.copy_image(self.path)
        payload = copy.call_args.args[0]
        self.assertEqual(int.from_bytes(payload[:4], "little"), 40)
        self.assertEqual(int.from_bytes(payload[4:8], "little"), 3)
        self.assertEqual(int.from_bytes(payload[8:12], "little"), 2)
        self.assertEqual(int.from_bytes(payload[14:16], "little"), 24)

    def test_linux_payload_is_png_and_prefers_wayland(self):
        with patch.object(clipboard.sys, "platform", "linux"), patch.dict(clipboard.os.environ, {"WAYLAND_DISPLAY": "wayland-0"}), patch.object(clipboard.shutil, "which", return_value="/usr/bin/wl-copy"), patch.object(clipboard.subprocess, "run") as run:
            clipboard.copy_image(self.path)
        self.assertEqual(run.call_args.args[0], ["wl-copy", "--type", "image/png"])
        with Image.open(io.BytesIO(run.call_args.kwargs["input"])) as image:
            self.assertEqual(image.format, "PNG")
            self.assertEqual(image.size, (3, 2))

    def test_x11_uses_image_clipboard_selection(self):
        with patch.object(clipboard.sys, "platform", "linux"), patch.dict(clipboard.os.environ, {}, clear=True), patch.object(clipboard.shutil, "which", return_value="/usr/bin/xclip"), patch.object(clipboard.subprocess, "run") as run:
            clipboard.copy_image(self.path)
        self.assertEqual(run.call_args.args[0], ["xclip", "-selection", "clipboard", "-t", "image/png", "-i"])

    def test_missing_linux_clipboard_tool_is_explained(self):
        with patch.object(clipboard.sys, "platform", "linux"), patch.object(clipboard.shutil, "which", return_value=None):
            with self.assertRaisesRegex(OSError, "wl-copy.*xclip"):
                clipboard.copy_image(self.path)

    def test_windows_transfers_memory_ownership_only_on_success(self):
        for success in (True, False):
            kernel, user = Mock(), Mock()
            kernel.GlobalAlloc.return_value = 123
            kernel.GlobalLock.return_value = 456
            user.GetForegroundWindow.return_value = 789
            user.OpenClipboard.return_value = True
            user.EmptyClipboard.return_value = True
            user.SetClipboardData.return_value = 123 if success else 0
            with self.subTest(success=success), patch.object(clipboard.ctypes, "WinDLL", side_effect=[kernel, user], create=True), patch.object(clipboard.ctypes, "memmove"):
                if success:
                    clipboard._windows_image(b"pixels")
                    kernel.GlobalFree.assert_not_called()
                else:
                    with self.assertRaises(OSError):
                        clipboard._windows_image(b"pixels")
                    kernel.GlobalFree.assert_called_once_with(123)
            user.OpenClipboard.assert_called_once_with(789)
            user.CloseClipboard.assert_called_once()


if __name__ == "__main__":
    unittest.main()
