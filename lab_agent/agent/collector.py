from agent.modules import cpu, devices, memory, storage, system

COLLECTORS = {
    "system": system.collect,
    "cpu": cpu.collect,
    "memory": memory.collect,
    "storage": storage.collect,
    "devices": devices.collect,
}


def collect(section="all"):
    names = COLLECTORS if section == "all" else [section]
    result = {}
    for name in names:
        try:
            result[name] = COLLECTORS[name]()
        except Exception as exc:
            result[name] = {"error": str(exc)}
    return result
