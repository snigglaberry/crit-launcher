# Crit Launcher

Crit Launcher is a open source minecraft launcher written in python and html

<details>
<summary>notes</summary>
we are not affiliated with microsoft or mojang

the themes which aim to replicate other launchers are completely custom built, no original or decompiled code was used for their creation therefore are completly unrelated, if you are fastclient or modrinth kindly create a support ticket in the discord server for any requests.
</details>

## project layout
the backend is the `crit_launcher/` package, one folder per feature. see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for where everything lives and how to debug it.

install dependencies: `python -m pip install -r requirements.txt`
run from source: `python crit.py`
tests: `python -m unittest discover -s tests`

HTTPS requests use the system's trusted certificates plus the Mozilla CA bundle from `certifi`.
The bundle is included in packaged builds so downloads also work on PCs with incomplete
certificate stores. Certificate and hostname verification stay enabled.

## Minecraft Bedrock (Windows)

Bedrock is built into Crit Launcher; no separate launcher is needed. When running from source,
Crit Launcher keeps Bedrock instance metadata and downloads in `launcher_data/bedrock/instances/`
and the release cache in `launcher_data/bedrock/cache/`, separate from Java instances. Windows
still manages the registered Minecraft package and its in-game save location.

## compilation
first install the source code and dependencies (the `icon.ico` is already in the folder)
then run
```
python -m pip install -r requirements.txt pyinstaller
python -m PyInstaller --onefile --windowed --name crit --icon=icon.ico --add-data "index.html;." --add-data "assets;assets" --collect-data certifi crit.py
```
setup:
[innosetup](https://jrsoftware.org/isinfo.php)
then run `packaging/windows/critsetup.iss`

linux: run `bash packaging/linux/build-appimage.sh` or use the manual **Build Linux AppImage** GitHub Actions workflow.

Screenshot Copy image uses the Windows clipboard directly. On Linux, install `wl-clipboard` for Wayland or `xclip` for X11 to copy screenshot images.

## release signatures

Change `APP_VERSION` in `crit_launcher/version.py` on `main`, or run **Actions → Release Crit Launcher**
on `main` for an untagged version. The workflow builds both platforms and waits for `snigglaberry`
to approve **Review deployments → release**. Check the commit and both artifacts before approval.
Only the approved job can use the `release` environment's `RELEASE_SIGNING_KEY`. It signs the three
binaries' checksums, verifies them, and publishes all five files under `v<APP_VERSION>` at that commit.

The Windows updater checks the signed tag and the SHA-256 of `setup.exe` before running it.
Launchers that trust only the original key (including v1.9) need a one-time manual install from
[Releases](https://github.com/snigglaberry/crit-launcher/releases) to accept the new signing key.

To verify a downloaded release locally, put all five files in `release-assets/` and use the exact tag
with a checkout that trusts its key. Verification requires `certifi` from `requirements.txt`.

```powershell
python packaging/release.py verify --tag v2.0 release-assets/crit.exe release-assets/setup.exe release-assets/Crit_Launcher_linux.AppImage
```
