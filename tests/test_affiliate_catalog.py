import json
import unittest
from pathlib import Path
from urllib.parse import urlparse

import config

ROOT = Path(__file__).resolve().parents[1]
OWNER_LINK_IDS = {
    "owner-aviasales",
    "owner-klook",
    "owner-yesim",
    "owner-kiwitaxi",
    "owner-localrent",
    "owner-travelpayouts",
    "owner-tiqets",
    "owner-kiwi-uk",
    "owner-kiwi-us",
    "owner-kiwi-fi",
    "owner-kiwi-it",
    "owner-kiwi-da",
    "owner-kiwi-de",
    "owner-kiwi-last-minute",
    "owner-kiwi-country-route",
    "owner-kiwi-fr",
    "owner-kiwi-es",
    "owner-kiwi-br",
    "owner-kiwi-pl",
    "owner-kiwi-nl",
    "owner-kiwi-in",
    "owner-kiwi-cz",
    "owner-gigsky",
    "owner-gigsky-ios",
    "owner-gigsky-android",
    "owner-airalo",
    "owner-gettransfer",
    "owner-drimsim",
    "owner-getrentacar",
    "owner-airhelp-plus",
    "owner-airhelp-missed",
    "owner-airhelp-us",
    "owner-gocity",
    "owner-economybookings",
    "owner-bikesbooking",
    "owner-qeeq",
    "owner-wegotrip",
    "owner-autoeurope",
    "owner-radicalstorage",
    "owner-intui",
    "owner-compensair",
    "owner-saily",
    "owner-kkday",
    "amazon-unknown-books",
    "amazon-hot-wheels-sprint-circuit",
    "amazon-jellycat-bagel-gift",
    "amazon-christmas-puzzle-100",
    "amazon-exploding-kittens-drawing-game",
    "amazon-customers-answer-everything",
}

class AffiliateCatalogTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with (ROOT / "affiliate-services.json").open(encoding="utf-8") as handle:
            cls.catalog = json.load(handle)
        cls.services = cls.catalog["services"]
        cls.by_id = {service["id"]: service for service in cls.services}
        cls.active = [service for service in cls.services if service.get("active") is True]

    def test_owner_supplied_catalog_is_complete_and_active(self):
        self.assertEqual({service["id"] for service in self.active}, OWNER_LINK_IDS)
        self.assertEqual(len(self.active), len(OWNER_LINK_IDS))
        self.assertEqual(self.catalog["marker"], "787950")
        self.assertEqual(self.catalog["trs"], "606759")

    def test_all_owner_supplied_short_links_are_unique_https_destinations(self):
        urls = [service["url"] for service in self.active]
        self.assertEqual(len(urls), len(set(urls)))
        for service in self.active:
            parsed = urlparse(service["url"])
            self.assertEqual(parsed.scheme, "https")
            self.assertTrue(parsed.hostname)
            if service["network"] == "travelpayouts":
                self.assertEqual(service["marker"], "787950")
                self.assertEqual(service["trs"], "606759")
                if service.get("tracking_url"):
                    tracking = urlparse(service["tracking_url"])
                    self.assertEqual(tracking.hostname, "tp.media")
                    self.assertIn("marker=787950", tracking.query)
                    self.assertIn("trs=606759", tracking.query)

    def test_old_catalog_entries_are_retired_not_rendered(self):
        retired = [service for service in self.services if service.get("active") is False]
        self.assertGreater(len(retired), 0)
        self.assertTrue(all(service.get("retired_reason") for service in retired))

    def test_catalog_mirrors_are_identical(self):
        expected = (ROOT / "affiliate-services.json").read_bytes()
        for relative_path in ("public/affiliate-services.json", "next-app/public/affiliate-services.json"):
            self.assertEqual((ROOT / relative_path).read_bytes(), expected)

    def test_python_config_loads_only_active_catalog_entries(self):
        self.assertEqual({service["id"] for service in config.AFFILIATE_SERVICES}, OWNER_LINK_IDS)
        for configured in config.AFFILIATE_SERVICES:
            self.assertEqual(configured["url"], self.by_id[configured["id"]]["url"])

    def test_dynamic_catalog_hides_retired_cards_and_renders_active_links(self):
        script = (ROOT / "affiliate-links.js").read_text(encoding="utf-8")
        self.assertIn('service.active === false', script)
        self.assertIn('trtt-owner-approved-affiliate-catalog', script)
        self.assertIn('service.active === true', script)
        self.assertIn('sponsored nofollow noopener noreferrer', script)

    def test_blog_draft_engine_uses_new_owner_campaigns(self):
        from trtt_787950_master import AFFILIATES, AMAZON_ITEMS
        self.assertEqual(AFFILIATES["aviasales"], self.by_id["owner-aviasales"]["url"])
        self.assertEqual(AFFILIATES["klook"], self.by_id["owner-klook"]["url"])
        self.assertEqual(AFFILIATES["yesim"], self.by_id["owner-yesim"]["url"])
        self.assertEqual(AFFILIATES["kiwitaxi"], self.by_id["owner-kiwitaxi"]["url"])
        self.assertEqual(AFFILIATES["localrent"], self.by_id["owner-localrent"]["url"])
        self.assertEqual(AFFILIATES["tiqets"], self.by_id["owner-tiqets"]["url"])
        self.assertEqual(len(AMAZON_ITEMS), 6)
        for item in AMAZON_ITEMS:
            self.assertIn(item[1], {s["url"] for s in self.active if s["network"] == "amazon-associates"})

if __name__ == "__main__":
    unittest.main()
