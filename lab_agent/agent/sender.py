import json
from urllib.request import Request, urlopen


def send(url, snapshot):
    body = json.dumps(snapshot).encode("utf-8")
    request = Request(url, data=body, headers={"Content-Type": "application/json"}, method="POST")
    with urlopen(request, timeout=10) as response:
        return response.status
