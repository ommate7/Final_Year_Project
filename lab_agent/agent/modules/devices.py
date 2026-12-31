import ctypes
import re
import sys
import uuid
from ctypes import wintypes as w


def deduplicate(items):
    groups = {}
    for item in items:
        container = (item.get("container") or "").strip().lower()
        if container.strip("{}") == "00000000-0000-0000-0000-000000000000":
            container = ""
        key = container or (item.get("id") or "").lower()
        name = (item.get("name") or "").strip()
        if not key or not name:
            continue
        # Windows often gives a headset separate playback endpoint IDs.
        if (item.get("type") or "").lower() == "audioendpoint":
            match = re.fullmatch(r"(?:Headset|Headphones) \((.+)\)", name, re.I)
            if match:
                product = re.sub(r"\s+(?:[-–]\s*)?Hands[ -]Free.*$", "", match.group(1), flags=re.I)
                key = "headset:" + product.strip().lower()
                name = "Headset (" + product.strip() + ")"
        if key not in groups:
            groups[key] = {"name": name, "types": set()}
        elif len(name) > len(groups[key]["name"]):
            groups[key]["name"] = name
        if item.get("type"):
            groups[key]["types"].add(item["type"])
    return [
        {"name": group["name"], "types": sorted(group["types"])}
        for group in groups.values()
    ]


def collect():
    if sys.platform != "win32":
        raise RuntimeError("Device detection currently supports Windows only.")

    class DeviceInfo(ctypes.Structure):
        _fields_ = [("cbSize", w.DWORD), ("ClassGuid", ctypes.c_byte * 16),
                    ("DevInst", w.DWORD), ("Reserved", ctypes.c_size_t)]

    class Guid(ctypes.Structure):
        _fields_ = [("a", w.DWORD), ("b", w.WORD), ("c", w.WORD),
                    ("d", ctypes.c_ubyte * 8)]

    class PropertyKey(ctypes.Structure):
        _fields_ = [("fmtid", Guid), ("pid", w.DWORD)]

    api = ctypes.WinDLL("setupapi", use_last_error=True)
    get_set = api.SetupDiGetClassDevsW
    get_set.argtypes = [ctypes.c_void_p, w.LPCWSTR, w.HWND, w.DWORD]
    get_set.restype = w.HANDLE
    enum = api.SetupDiEnumDeviceInfo
    enum.argtypes = [w.HANDLE, w.DWORD, ctypes.POINTER(DeviceInfo)]
    enum.restype = w.BOOL
    prop = api.SetupDiGetDeviceRegistryPropertyW
    prop.argtypes = [w.HANDLE, ctypes.POINTER(DeviceInfo), w.DWORD,
                     ctypes.c_void_p, ctypes.c_void_p, w.DWORD, ctypes.c_void_p]
    prop.restype = w.BOOL
    instance = api.SetupDiGetDeviceInstanceIdW
    instance.argtypes = [w.HANDLE, ctypes.POINTER(DeviceInfo), w.LPWSTR,
                         w.DWORD, ctypes.c_void_p]
    instance.restype = w.BOOL
    container_prop = api.SetupDiGetDevicePropertyW
    container_prop.argtypes = [w.HANDLE, ctypes.POINTER(DeviceInfo),
                               ctypes.POINTER(PropertyKey), ctypes.c_void_p,
                               ctypes.c_void_p, w.DWORD, ctypes.c_void_p, w.DWORD]
    container_prop.restype = w.BOOL
    destroy = api.SetupDiDestroyDeviceInfoList
    destroy.argtypes = [w.HANDLE]
    destroy.restype = w.BOOL

    key = PropertyKey()
    ctypes.memmove(ctypes.byref(key.fmtid),
                   uuid.UUID("8c7ed206-3f8a-4827-b3ab-ae9e1faefc6c").bytes_le, 16)
    key.pid = 2
    allowed = {"keyboard", "mouse", "monitor", "audioendpoint", "camera", "image", "printer"}
    handle = get_set(None, None, None, 0x02 | 0x04)  # PRESENT | ALLCLASSES
    if handle == ctypes.c_void_p(-1).value:
        raise ctypes.WinError(ctypes.get_last_error())

    def read_string(info, property_id):
        buf = ctypes.create_unicode_buffer(2048)
        if prop(handle, ctypes.byref(info), property_id, None, buf,
                ctypes.sizeof(buf), None):
            return buf.value
        return ""

    items = []
    try:
        index = 0
        while True:
            info = DeviceInfo()
            info.cbSize = ctypes.sizeof(info)
            if not enum(handle, index, ctypes.byref(info)):
                error = ctypes.get_last_error()
                if error != 259:  # ERROR_NO_MORE_ITEMS
                    raise ctypes.WinError(error)
                break
            index += 1
            kind = read_string(info, 7)  # SPDRP_CLASS
            if kind.lower() not in allowed:
                continue
            name = read_string(info, 12) or read_string(info, 0)
            id_buf = ctypes.create_unicode_buffer(2048)
            instance(handle, ctypes.byref(info), id_buf, len(id_buf), None)
            guid = Guid()
            container = ""
            if container_prop(handle, ctypes.byref(info), ctypes.byref(key), None,
                              ctypes.byref(guid), ctypes.sizeof(guid), None, 0):
                container = str(uuid.UUID(bytes_le=bytes(guid)))
            items.append({"id": id_buf.value, "container": container,
                          "name": name, "type": kind})
    finally:
        destroy(handle)
    return deduplicate(items)
