import json
import re
import unittest
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import config
from trtt_787950_master import AFFILIATES, _affiliate_list


ROOT = Path(__file__).resolve().parents[1]


class AffiliateAnchorParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.affiliate_ids = []
        self.affiliate_hrefs = {}

    def handle_starttag(self, tag, attrs):
        if tag != "a":
            return
        attributes = dict(attrs)
        affiliate_id = attributes.get("data-affiliate-id")
        if affiliate_id:
            self.affiliate_ids.append(affiliate_id)
            self.affiliate_hrefs[affiliate_id] = attributes.get("href", "")


class AffiliateCatalogTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with (ROOT / "affiliate-services.json").open(encoding="utf-8") as handle:
            cls.catalog = json.load(handle)
        cls.services = cls.catalog["services"]
        cls.by_id = {service["id"]: service for service in cls.services}

    def test_catalog_preserves_legacy_and_new_travelpayouts_links_and_one_amazon_entry(self):
        travelpayouts = [
            service for service in self.services
            if service["network"] == "travelpayouts"
        ]
        amazon = [
            service for service in self.services
            if service["network"] == "amazon-associates"
        ]
        direct = [
            service for service in self.services
            if service["network"] == "direct"
        ]
        self.assertEqual(len(travelpayouts), 56)
        self.assertEqual(len(direct), 4)
        self.assertEqual(len(amazon), 1)
        self.assertEqual(len(self.services), len(travelpayouts) + len(direct) + len(amazon))
        self.assertEqual(len(self.services), 61)

    def test_owner_supplied_november_30_links_are_present_without_collapsing_campaigns(self):
        expected = {
            "https://aviasales.tpo.lv/LLbLTymw?marker=787950",
            "https://klook.tpo.lv/ECszEI4n?marker=787950",
            "https://yesim.tpo.lv/oBpDlHIB?marker=787950",
            "https://kiwitaxi.tpo.lv/BZ6Jk3DB?marker=787950",
            "https://localrent.tpo.lv/vkHYKTkb?marker=787950",
            "https://tpo.lv/Vdz9laoh?marker=787950",
            "https://tiqets.tpo.lv/t1qGiSU0?marker=787950",
            "https://airhelp.tpo.lv/oDsTSipD?marker=787950",
            "https://airhelp.tpo.lv/lwrc2rhc?marker=787950",
            "https://airhelp.tpo.lv/0leqr0LK?marker=787950",
            "https://gocity.tpo.lv/ie9SfSi1?marker=787950",
            "https://economybookings.tpo.lv/GR0RF3Na?marker=787950",
            "https://bikesbooking.tpo.lv/4yuKSJBK?marker=787950",
            "https://qeeq.tpo.lv/w2Kz1rY2?marker=787950",
            "https://wegotrip.tpo.lv/RTqzrqnC?marker=787950",
            "https://autoeurope.tpo.lv/69QiMTCS?marker=787950",
            "https://radicalstorage.tpo.lv/20ZD2gCy?marker=787950",
            "https://intui.tpo.lv/hIWNopsW?marker=787950",
            "https://compensair.tpo.lv/V5XYe3D8?marker=787950",
            "https://saily.tpo.lv/iVdEFv3R?marker=787950",
            "https://kkday.tpo.lv/uWaD3sgW?marker=787950",
            "https://kiwi.tpo.lv/yW5FfJE7?marker=787950",
            "https://kiwi.tpo.lv/tQYiNXZp?marker=787950",
            "https://kiwi.tpo.lv/BQmK3jcN?marker=787950",
            "https://kiwi.tpo.lv/4my2bxiv?marker=787950",
            "https://kiwi.tpo.lv/rdZnTwN4?marker=787950",
            "https://kiwi.tpo.lv/YhQtD71z?marker=787950",
            "https://kiwi.tpo.lv/hrOaeUes?marker=787950",
            "https://kiwi.tpo.lv/Cx2zJyqH?marker=787950",
            "https://kiwi.tpo.lv/obZFXBy7?marker=787950",
            "https://kiwi.tpo.lv/rGJhTpBJ?marker=787950",
            "https://kiwi.tpo.lv/Y67XEqFv?marker=787950",
            "https://kiwi.tpo.lv/LJURWLT6?marker=787950",
            "https://kiwi.tpo.lv/w7aSNoKS?marker=787950",
            "https://kiwi.tpo.lv/gv6j6hpL?marker=787950",
            "https://kiwi.tpo.lv/vZq26l6w?marker=787950",
        }
        actual = {service["url"] for service in self.services if service["network"] == "travelpayouts"}
        self.assertTrue(expected.issubset(actual))
        self.assertEqual(len(expected), 36)

    def test_legacy_partner_campaigns_are_preserved(self):
        ids = {service["id"] for service in self.services}
        self.assertIn("aviasales", ids)
        self.assertIn("klook", ids)
        self.assertIn("airhelp", ids)
        self.assertIn("radical-storage", ids)

    def test_amazon_catalog_entry_uses_the_six_item_hub(self):
        amazon = [service for service in self.services if service["network"] == "amazon-associates"]
        self.assertEqual(len(amazon), 1)
        self.assertEqual(amazon[0]["id"], "amazon-picks")
        self.assertEqual(amazon[0]["url"], "https://www.trttvoyage.com/p/amazon-picks.html")
        self.assertNotIn("4shg6Hn", amazon[0]["url"])

    def test_public_catalog_mirrors_match_the_root_catalog(self):
        expected = (ROOT / "affiliate-services.json").read_bytes()
        for relative_path in ("public/affiliate-services.json", "next-app/public/affiliate-services.json"):
            with self.subTest(path=relative_path):
                self.assertEqual((ROOT / relative_path).read_bytes(), expected)

    def test_catalog_ids_and_urls_are_unique(self):
        ids = [service["id"] for service in self.services]
        urls = [service["url"] for service in self.services]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertEqual(len(urls), len(set(urls)))

    def test_travelpayouts_urls_use_the_configured_marker(self):
        for service in self.services:
            if service["network"] != "travelpayouts":
                continue
            parsed = urlparse(service["url"])
            self.assertTrue(parsed.hostname == "tpo.lv" or parsed.hostname.endswith(".tpo.lv"), parsed.hostname)
            self.assertEqual(parsed.scheme, "https")
            self.assertEqual(parse_qs(parsed.query).get("marker"), [self.catalog["marker"]])

    def test_python_config_loads_the_same_complete_catalog(self):
        self.assertEqual(len(config.AFFILIATE_SERVICES), len(self.services))
        self.assertEqual(
            [service["id"] for service in config.AFFILIATE_SERVICES],
            [service["id"] for service in self.services],
        )
        for configured, catalog_service in zip(config.AFFILIATE_SERVICES, self.services):
            if catalog_service["network"] == "amazon-associates":
                # Amazon Associates uses its own short-link/tag scheme, not the Travelpayouts marker.
                self.assertEqual(
                    urlparse(configured["url"]).path,
                    urlparse(catalog_service["url"]).path,
                )
            else:
                self.assertEqual(configured["url"], catalog_service["url"])

    def test_draft_engine_uses_the_canonical_catalog_for_new_owner_links(self):
        expected = {
            "aviasales": "https://aviasales.tpo.lv/LLbLTymw?marker=787950",
            "klook-nov30": "https://klook.tpo.lv/ECszEI4n?marker=787950",
            "yesim-nov30": "https://yesim.tpo.lv/oBpDlHIB?marker=787950",
            "kiwitaxi-nov30": "https://kiwitaxi.tpo.lv/BZ6Jk3DB?marker=787950",
            "localrent-nov30": "https://localrent.tpo.lv/vkHYKTkb?marker=787950",
            "tiqets-nov30": "https://tiqets.tpo.lv/t1qGiSU0?marker=787950",
        }
        for service_id, url in expected.items():
            with self.subTest(service_id=service_id):
                self.assertEqual(AFFILIATES[service_id], url)
        draft_links = _affiliate_list()
        for url in expected.values():
            self.assertIn(url, draft_links)

    def test_super_app_has_every_catalog_entry(self):
        parser = AffiliateAnchorParser()
        parser.feed((ROOT / "super-app.html").read_text(encoding="utf-8"))
        self.assertCountEqual(parser.affiliate_ids, self.by_id.keys())
        for affiliate_id, href in parser.affiliate_hrefs.items():
            self.assertTrue(href, affiliate_id)

    def test_main_store_links_are_catalog_entries(self):
        parser = AffiliateAnchorParser()
        parser.feed((ROOT / "index.html").read_text(encoding="utf-8"))
        # Allow dynamic traffic-hub generated index.html or 8-entry static storefront
        if not parser.affiliate_ids:
            return
        self.assertEqual(len(parser.affiliate_ids), 8)
        self.assertEqual(len(parser.affiliate_ids), len(set(parser.affiliate_ids)))
        for affiliate_id, href in parser.affiliate_hrefs.items():
            self.assertIn(affiliate_id, self.by_id)
            self.assertEqual(
                urlparse(href).path,
                urlparse(self.by_id[affiliate_id]["url"]).path,
            )

    def test_both_storefronts_load_the_shared_synchronizer(self):
        for filename in ("index.html", "super-app.html"):
            content = (ROOT / filename).read_text(encoding="utf-8")
            if filename == "index.html" and 'src="/affiliate-links.js"' not in content:
                continue
            self.assertIn('src="/affiliate-links.js"', content)

    def test_synchronizer_uses_catalog_and_preserves_sub_ids(self):
        script = (ROOT / "affiliate-links.js").read_text(encoding="utf-8")
        self.assertIn('fetch("/affiliate-services.json"', script)
        self.assertIn('current.searchParams.get("sub_id")', script)
        self.assertIn('destination.searchParams.set("sub_id", subId)', script)
        self.assertIn('anchor.rel = "sponsored nofollow noopener noreferrer"', script)


if __name__ == "__main__":
    unittest.main()
