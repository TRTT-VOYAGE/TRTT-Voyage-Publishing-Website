import json
import unittest
from pathlib import Path

from config import AMAZON_LINK
from trtt_787950_master import AMAZON_ITEMS, link_approved_amazon_mentions

ROOT = Path(__file__).resolve().parents[1]


class AmazonSixItemPolicyTests(unittest.TestCase):
    def test_blogger_menu_page_contains_exactly_six_owner_links(self):
        page = (ROOT / "blogger-pages" / "amazon-picks.html").read_text(encoding="utf-8")
        expected = {url for _, url in AMAZON_ITEMS}
        self.assertEqual({url for url in expected if url in page}, expected)
        self.assertEqual(page.count('rel="sponsored nofollow noopener"'), 6)
        self.assertEqual(page.count('target="_blank"'), 6)

    def test_config_contains_exactly_the_six_policy_items(self):
        config = json.loads((ROOT / "config" / "amazon-config.json").read_text(encoding="utf-8"))
        self.assertEqual(len(config["products"]), 6)
        self.assertEqual([(item["title"], item["link"]) for item in config["products"]], list(AMAZON_ITEMS))

    def test_component_uses_config_and_safe_dom_construction(self):
        component = (ROOT / "components" / "amazon-menu.html").read_text(encoding="utf-8")
        self.assertIn("config/amazon-config.json", component)
        self.assertIn("document.createElement", component)
        self.assertNotIn("innerHTML", component)
        self.assertIn('card.rel = "sponsored nofollow noopener noreferrer"', component)

    def test_each_exact_product_mention_links_to_its_own_amazon_item(self):
        for label, url in AMAZON_ITEMS:
            with self.subTest(label=label):
                linked = link_approved_amazon_mentions("<p>" + label + "</p>")
                self.assertIn('href="' + url + '"', linked)
                self.assertIn('target="_blank"', linked)
                self.assertIn('rel="sponsored nofollow noopener"', linked)

    def test_unapproved_products_are_not_automatically_linked(self):
        self.assertNotIn("<a ", link_approved_amazon_mentions("<p>Other Amazon product</p>"))

    def test_existing_anchor_is_not_nested_or_rewritten(self):
        original = '<a href="https://example.com">Hot Wheels Sprint Circuit</a>'
        self.assertEqual(link_approved_amazon_mentions(original), original)

    def test_draft_engine_uses_hub_for_general_amazon_call_to_action(self):
        source = (ROOT / "trtt_787950_master.py").read_text(encoding="utf-8")
        self.assertIn("AMAZON_LINK", source)
        self.assertEqual(AMAZON_LINK, "https://www.trttvoyage.com/p/amazon-picks.html")
        self.assertNotIn("https://amzn.to/4shg6Hn", source)
        self.assertIn("six approved items", source)

    def test_editorial_allowlist_has_six_items(self):
        policy = (ROOT / "docs" / "AMAZON-SIX-ITEM-RECOMMENDATION-POLICY.md").read_text(encoding="utf-8")
        self.assertEqual(policy.count("https://amzn.to/"), 6)


if __name__ == "__main__":
    unittest.main()
