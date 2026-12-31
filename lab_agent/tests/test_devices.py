import unittest

from agent.modules.devices import deduplicate


class DeviceTests(unittest.TestCase):
    def test_headset_endpoints_share_name(self):
        items = [
            {"id": "a", "container": "1", "name": "Headphones (Acme)", "type": "AudioEndpoint"},
            {"id": "b", "container": "2", "name": "Headset (Acme Hands-Free)", "type": "AudioEndpoint"},
        ]
        self.assertEqual(deduplicate(items), [{"name": "Headset (Acme)", "types": ["AudioEndpoint"]}])

    def test_interfaces_share_container(self):
        items = [
            {"id": "a", "container": "ABC", "name": "Headset", "type": "AudioEndpoint"},
            {"id": "b", "container": "abc", "name": "USB Headset", "type": "Image"},
            {"id": "c", "container": "DEF", "name": "Mouse", "type": "Mouse"},
        ]
        result = deduplicate(items)
        self.assertEqual(len(result), 2)
        self.assertEqual(result[0]["name"], "USB Headset")

    def test_separate_devices_with_same_name(self):
        items = [
            {"id": "a", "name": "Mouse", "type": "Mouse"},
            {"id": "b", "name": "Mouse", "type": "Mouse"},
        ]
        self.assertEqual(len(deduplicate(items)), 2)
