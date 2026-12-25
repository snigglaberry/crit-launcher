"""Copy screenshot pixels to the desktop clipboard."""

import ctypes
import io
import os
import shutil
import subprocess
import sys

from PIL import Image


def _windows_image(data):
    from ctypes import wintypes

    kernel = ctypes.WinDLL("kernel32", use_last_error=True)
    user = ctypes.WinDLL("user32", use_last_error=True)
    kernel.GlobalAlloc.argtypes = [wintypes.UINT, ctypes.c_size_t]
    kernel.GlobalAlloc.restype = wintypes.HGLOBAL
    kernel.GlobalLock.argtypes = [wintypes.HGLOBAL]
    kernel.GlobalLock.restype = ctypes.c_void_p
    kernel.GlobalUnlock.argtypes = [wintypes.HGLOBAL]
    kernel.GlobalFree.argtypes = [wintypes.HGLOBAL]
    user.OpenClipboard.argtypes = [wintypes.HWND]
    user.OpenClipboard.restype = wintypes.BOOL
    user.GetForegroundWindow.restype = wintypes.HWND
    user.EmptyClipboard.restype = wintypes.BOOL
    user.SetClipboardData.argtypes = [wintypes.UINT, wintypes.HANDLE]
    user.SetClipboardData.restype = wintypes.HANDLE
    user.CloseClipboard.restype = wintypes.BOOL
    handle = kernel.GlobalAlloc(0x0002, len(data))
    if not handle:
        raise OSError("Couldn't allocate clipboard memory.")
    try:
        pointer = kernel.GlobalLock(handle)
        if not pointer:
            raise OSError("Couldn't prepare the image for copying.")
        try:
            ctypes.memmove(pointer, data, len(data))
        finally:
            kernel.GlobalUnlock(handle)
        if not user.OpenClipboard(user.GetForegroundWindow()):
            raise OSError("The clipboard is busy. Try copying again.")
        try:
            if not user.EmptyClipboard() or not user.SetClipboardData(8, handle):
                raise OSError("Couldn't put the image on the clipboard.")
            # Windows owns the movable DIB allocation after SetClipboardData succeeds.
            handle = None
        finally:
            user.CloseClipboard()
    finally:
        if handle:
            kernel.GlobalFree(handle)


def copy_image(path):
    with Image.open(path) as image:
        output = io.BytesIO()
        if sys.platform == "win32":
            image.convert("RGB").save(output, "BMP")
            _windows_image(output.getvalue()[14:])
            return
        image.save(output, "PNG")
    if os.environ.get("WAYLAND_DISPLAY") and shutil.which("wl-copy"):
        command = ["wl-copy", "--type", "image/png"]
    elif shutil.which("xclip"):
        command = ["xclip", "-selection", "clipboard", "-t", "image/png", "-i"]
    else:
        raise OSError("Copy image needs wl-copy on Wayland or xclip on X11.")
    subprocess.run(command, input=output.getvalue(), stdout=subprocess.DEVNULL,
                   stderr=subprocess.DEVNULL, check=True, timeout=10)
