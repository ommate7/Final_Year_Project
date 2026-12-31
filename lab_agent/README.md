# Smart Computer Lab Agent

Windows-first Python agent. No web framework or database is required for local testing.

## 1. Structure

```text
lab_agent/
  launcher.py            Executable entry point
  agent/
    main.py              Command line and monitoring loop
    collector.py         Combines module results
    sender.py            Optional JSON delivery to backend
    modules/
      system.py          Hostname and OS
      cpu.py             CPU usage
      memory.py          RAM usage
      storage.py         Drive space
      devices.py         Input/output devices
  tests/
    test_devices.py      Device grouping tests
  requirements.txt
  build_agent.ps1
```

## 2. Set up

Open PowerShell in this folder. Install Python 3 first if needed.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

## 3. Test each feature

```powershell
.\.venv\Scripts\python.exe -m agent.main --section cpu
.\.venv\Scripts\python.exe -m agent.main --section memory
.\.venv\Scripts\python.exe -m agent.main --section storage
.\.venv\Scripts\python.exe -m agent.main --section system
.\.venv\Scripts\python.exe -m agent.main --section devices
.\.venv\Scripts\python.exe -m unittest discover -v
```

Each command runs independently. The device collector uses Windows SetupAPI and groups interfaces by device container ID. Headset and headphone endpoints with matching product names are also grouped. Identical headset models may be merged by this name-based rule. Other devices without a container ID are kept separate by instance ID. Windows may still expose some physical devices under multiple IDs.

## 4. Run the agent

```powershell
.\.venv\Scripts\python.exe -m agent.main
.\.venv\Scripts\python.exe -m agent.main --watch --interval 10
```

The first command prints one JSON snapshot. The second repeats until Ctrl+C. Each interval is a delay after collection. Device collection runs on every snapshot and may take time.

Once a backend endpoint exists, add `--url http://YOUR-BACKEND/agent` to POST snapshots. The backend must accept JSON. Sending is optional and failures are printed.

## 5. Build one executable

```powershell
.\.venv\Scripts\python.exe -m pip install pyinstaller
.\.venv\Scripts\python.exe -m PyInstaller --onefile --name lab_agent launcher.py
.\dist\lab_agent.exe --watch --interval 10
```

The executable is in `dist/lab_agent.exe`. It currently runs as a console program. Automatic startup and Windows service deployment are not configured.

## 6. Add a feature

Create a function named `collect()` in a new module, register it in `agent/collector.py`, then add a test. Its name becomes a `--section` option automatically.
