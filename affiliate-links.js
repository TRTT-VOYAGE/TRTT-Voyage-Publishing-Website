(function () {
  "use strict";
  async function syncAffiliateLinks() {
    const response = await fetch("/affiliate-services.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("Affiliate catalog unavailable");
    const catalog = await response.json();
    const services = new Map((catalog.services || []).map((service) => [service.id, service]));

    document.querySelectorAll("a[data-affiliate-id]").forEach((anchor) => {
      const service = services.get(anchor.dataset.affiliateId);
      if (!service || service.active === false) {
        anchor.hidden = true;
        anchor.setAttribute("aria-hidden", "true");
        return;
      }
      const destination = new URL(service.url, window.location.href);
      const current = new URL(anchor.href, window.location.href);
      const subId = current.searchParams.get("sub_id");
      if (subId) destination.searchParams.set("sub_id", subId);
      anchor.href = destination.toString();
      anchor.target = "_blank";
      anchor.rel = "sponsored nofollow noopener noreferrer";
    });

    const active = (catalog.services || []).filter((service) => service.active === true);
    if (!active.length || document.getElementById("trtt-owner-approved-affiliate-catalog")) return;
    const section = document.createElement("section");
    section.id = "trtt-owner-approved-affiliate-catalog";
    section.setAttribute("aria-labelledby", "trtt-affiliate-catalog-title");
    section.style.cssText = "max-width:1100px;margin:32px auto;padding:20px;color:#11152D";
    const heading = document.createElement("h2");
    heading.id = "trtt-affiliate-catalog-title";
    heading.textContent = "TRTT Voyage — Owner-approved travel & Amazon links";
    heading.style.cssText = "font-size:clamp(20px,3vw,28px);font-weight:800;margin:0 0 8px";
    const note = document.createElement("p");
    note.textContent = "Partner links may earn TRTT Voyage a commission at no extra cost to you. Compare the provider's current terms before booking.";
    note.style.cssText = "font-size:13px;line-height:1.6;margin:0 0 16px";
    const grid = document.createElement("div");
    grid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px";
    active.forEach((service) => {
      const link = document.createElement("a");
      link.href = service.url;
      link.target = "_blank";
      link.rel = "sponsored nofollow noopener noreferrer";
      link.textContent = service.name;
      link.style.cssText = "display:block;padding:13px;border:1px solid #B77991;border-radius:10px;color:#11152D;background:#fff;text-decoration:none;font-weight:700";
      if (service.tracking_url) link.dataset.trackingUrl = service.tracking_url;
      grid.appendChild(link);
    });
    section.append(heading, note, grid);
    (document.querySelector("main") || document.body).appendChild(section);
  }
  syncAffiliateLinks().catch((error) => console.warn("Affiliate catalog sync unavailable; fallback links retained:", error));
})();
