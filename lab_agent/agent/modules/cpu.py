import psutil


def collect():
    return {
        "usage_percent": psutil.cpu_percent(interval=0.2),
        "logical_cores": psutil.cpu_count(logical=True),
    }
