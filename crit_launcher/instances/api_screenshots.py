"""JS-bridge API: screenshots."""

import base64

from ..core.clipboard import copy_image
from ..core.fsutil import is_within
from ..core.logs import log_exception
from ..core.system import open_in_file_manager
from .store import instance_game_dir, read_instance_meta


class ScreenshotsApi:
    """Instance screenshots."""

    def _screenshot_path(self, instance_name, filename):
        if not read_instance_meta(instance_name):
            raise ValueError("Instance not found.")
        if not isinstance(filename, str) or not filename or any(c in filename for c in ("/", "\\", ":", "\0")):
            raise ValueError("Invalid screenshot filename.")
        folder = instance_game_dir(instance_name) / "screenshots"
        path = folder / filename
        if path.suffix.lower() not in (".png", ".jpg", ".jpeg") or path.is_symlink() or not is_within(folder, path) or not path.is_file():
            raise ValueError("Screenshot not found.")
        return path

    def get_instance_screenshots(self, instance_name):
        try:
            meta = read_instance_meta(instance_name)
            if not meta:
                return {"success": False, "error": "Instance not found."}
            folder = instance_game_dir(instance_name) / "screenshots"
            if not folder.is_dir():
                return {"success": True, "screenshots": []}
            shots = []
            for p in sorted(folder.iterdir(), key=lambda p: p.stat().st_mtime, reverse=True):
                if p.is_file() and not p.is_symlink() and is_within(folder, p) and p.suffix.lower() in (".png", ".jpg", ".jpeg"):
                    stat = p.stat()
                    shots.append({"file": p.name, "taken": stat.st_mtime, "size": stat.st_size})
            return {"success": True, "screenshots": shots}
        except Exception:
            log_exception("get_instance_screenshots")
            return {"success": False, "error": "Couldn't read the screenshots folder."}

    def get_screenshot_image(self, instance_name, filename):
        try:
            path = self._screenshot_path(instance_name, filename)
            if path.stat().st_size > 40_000_000:
                return {"success": False, "error": "That screenshot is too large to preview."}
            ext = path.suffix.lower()
            mime = "image/png" if ext == ".png" else "image/jpeg"
            data = base64.b64encode(path.read_bytes()).decode("ascii")
            return {"success": True, "image": f"data:{mime};base64,{data}"}
        except ValueError as e:
            return {"success": False, "error": str(e)}
        except Exception:
            log_exception("get_screenshot_image")
            return {"success": False, "error": "Couldn't read that screenshot."}

    def copy_screenshot(self, instance_name, filename):
        try:
            path = self._screenshot_path(instance_name, filename)
            if path.stat().st_size > 40_000_000:
                return {"success": False, "error": "That screenshot is too large to copy."}
            copy_image(path)
            return {"success": True}
        except ValueError as e:
            return {"success": False, "error": str(e)}
        except OSError as e:
            return {"success": False, "error": str(e) or "Couldn't copy that screenshot."}
        except Exception:
            log_exception("copy_screenshot")
            return {"success": False, "error": "Couldn't copy that screenshot."}

    def delete_screenshot(self, instance_name, filename):
        try:
            self._screenshot_path(instance_name, filename).unlink()
            return {"success": True}
        except ValueError as e:
            return {"success": False, "error": str(e)}
        except Exception:
            log_exception("delete_screenshot")
            return {"success": False, "error": "Couldn't delete that screenshot."}

    def open_screenshots_folder(self, instance_name):
        try:
            if not read_instance_meta(instance_name):
                return {"success": False, "error": "Instance not found."}
            open_in_file_manager(instance_game_dir(instance_name) / "screenshots")
            return {"success": True}
        except Exception:
            log_exception("open_screenshots_folder")
            return {"success": False, "error": "Couldn't open the screenshots folder."}
