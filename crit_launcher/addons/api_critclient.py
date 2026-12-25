"""JS-bridge API: Crit Client."""

import json
import tempfile
import threading
from pathlib import Path
from zipfile import ZipFile

from ..config.paths import TMP_DIR
from ..core.http import http_download
from ..core.logs import log_exception
from ..core.progress import ProgressTracker
from ..instances.store import (
    instance_mods_dir,
    list_instances,
    read_instance_meta,
    sanitize_instance_name,
)
from .critclient import (
    CRIT_CLIENT_LOADER,
    CRIT_CLIENT_MODPACK_LOADER,
    CRIT_CLIENT_MODPACK_LOADER_VERSION,
    CRIT_CLIENT_MODPACK_MC_VERSION,
    CRIT_CLIENT_MODPACK_SHA256,
    CRIT_CLIENT_MODPACK_SIZE,
    CRIT_CLIENT_MODPACK_URL,
    client_jar_status,
    install_client_jar,
    latest_client_assets,
)


class CritClientApi:
    """Install the Crit Client modpack for new instances and the JAR for updates."""

    def get_critclient_info(self):
        try:
            assets = latest_client_assets()
        except Exception:
            log_exception("get_critclient_info")
            assets = {}

        statuses = {}
        for meta in list_instances() if assets else ():
            name = meta.get("name")
            asset = assets.get(meta.get("version")) if meta.get("loader") == CRIT_CLIENT_LOADER else None
            if not name or not asset:
                continue
            try:
                statuses[name] = client_jar_status(instance_mods_dir(name), asset)
            except (OSError, ValueError):
                log_exception(f"check Crit Client in {name}")
        versions = {CRIT_CLIENT_LOADER: {mc: asset.url for mc, asset in assets.items()}} if assets else {}
        return {
            "success": True,
            "versions": versions,
            "statuses": statuses,
            "creation_pack": {
                "version": CRIT_CLIENT_MODPACK_MC_VERSION,
                "loader": CRIT_CLIENT_MODPACK_LOADER,
                "loader_version": CRIT_CLIENT_MODPACK_LOADER_VERSION,
            },
        }

    def install_critclient(self, instance_name):
        """Start an install or update of only the Crit Client JAR."""
        try:
            name = sanitize_instance_name(instance_name)
        except (AttributeError, ValueError):
            return {"success": False, "error": "Invalid instance name."}
        with self._proc_lock:
            if self._closing:
                return {"success": False, "error": "The launcher is closing."}
            if name in self._processes:
                return {"success": False, "error": "Stop the instance before updating Crit Client."}
            if name in self._installing or name in self._importing:
                return {"success": False, "error": "Wait for the instance to finish installing."}
            meta = read_instance_meta(name)
            if not meta:
                return {"success": False, "error": "Instance not found."}
            if meta.get("loader") != CRIT_CLIENT_LOADER:
                return {"success": False, "error": "Crit Client needs Fabric."}
            self._installing.add(name)

        try:
            threading.Thread(target=self._critclient_jar_worker, args=(name, meta.get("version")),
                             daemon=True).start()
            return {"success": True}
        except Exception:
            with self._proc_lock:
                self._installing.discard(name)
            log_exception("start Crit Client JAR install")
            return {"success": False, "error": "Couldn't start the Crit Client install."}

    def _critclient_jar_worker(self, name, mc_version):
        result = {"instance": name, "success": False}
        try:
            asset = latest_client_assets().get(mc_version)
            if asset is None:
                result["message"] = f"Crit Client isn't available for Minecraft {mc_version}."
                return
            mods_dir = instance_mods_dir(name)
            status = client_jar_status(mods_dir, asset)
            if status != "current":
                install_client_jar(mods_dir, asset)
            message = ("Crit Client is up to date." if status == "current" else
                       f"Crit Client {'installed' if status == 'missing' else 'updated'} for {name}.")
            result.update(success=True, message=message)
        except FileExistsError as exc:
            result["message"] = str(exc)
        except PermissionError:
            result["message"] = "Couldn't replace the Crit Client JAR. Close any games using it and try again."
        except Exception:
            log_exception("install Crit Client JAR")
            result["message"] = "Couldn't install the Crit Client JAR. Check your connection and try again."
        finally:
            with self._proc_lock:
                self._installing.discard(name)
            self.emit("critClientFinished", result)
            self.push_state()

    def _critclient_worker(self, name, mc_version, loader, loader_version):
        try:
            self.emit("installStarted", {"instance": name, "title": f"Installing Crit Client into {name}..."})
            tracker = ProgressTracker(self.emit)
            TMP_DIR.mkdir(parents=True, exist_ok=True)
            with tempfile.TemporaryDirectory(prefix="crit-client-pack-", dir=TMP_DIR) as temp:
                pack_path = Path(temp) / "crit-client-26.2.zip"
                tracker.reset(CRIT_CLIENT_MODPACK_SIZE)
                tracker.set_task("Downloading Crit Client modpack", force=True)
                http_download(
                    CRIT_CLIENT_MODPACK_URL, pack_path,
                    expected_size=CRIT_CLIENT_MODPACK_SIZE,
                    expected_sha1=CRIT_CLIENT_MODPACK_SHA256,
                    progress_cb=tracker.add,
                )
                with ZipFile(pack_path) as zf:
                    try:
                        manifest = json.loads(zf.read("manifest.json").decode("utf-8-sig"))
                    except KeyError as exc:
                        raise RuntimeError("The Crit Client download is missing its modpack manifest.") from exc
                    pack = self._curseforge_pack_loader(manifest)
                    expected = (CRIT_CLIENT_MODPACK_MC_VERSION, CRIT_CLIENT_MODPACK_LOADER,
                                CRIT_CLIENT_MODPACK_LOADER_VERSION)
                    if pack != expected or pack != (mc_version, loader, loader_version):
                        raise RuntimeError("The Crit Client modpack version or Fabric loader doesn't match.")
                    self._install_cf_manifest(zf, manifest, tracker, target_name=name)

            self.emit("installFinished", {
                "instance": name,
                "message": f"Crit Client modpack installed into {name}.",
            })
        except Exception as exc:
            log_exception("Crit Client modpack install failed")
            self.emit("installError", {"message": f"Crit Client install failed: {exc}"})
        finally:
            with self._proc_lock:
                self._installing.discard(name)
            self.push_state()
