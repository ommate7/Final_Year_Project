import psutil


def collect():
    drives = []
    for partition in psutil.disk_partitions(all=False):
        try:
            usage = psutil.disk_usage(partition.mountpoint)
        except (OSError, PermissionError):
            continue
        drives.append({
            "mount": partition.mountpoint,
            "total_bytes": usage.total,
            "free_bytes": usage.free,
            "used_percent": usage.percent,
        })
    return drives
