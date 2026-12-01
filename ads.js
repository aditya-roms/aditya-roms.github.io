/**
 * AdSense Configuration
 * 1. Replace ADSENSE_CLIENT with your real "ca-pub-..." Publisher ID.
 * 2. Update each `data-ad-slot` in index.html with your real Ad Unit Slot IDs.
 * 3. Set USE_PLACEHOLDER = false when deploying to production.
 */
const ADSENSE_CONFIG = {
  client: "ca-pub-4177603653340608",
  useAutoAdsOnly: false,
};

function renderPlaceholder(container) {
  const isBanner = container.classList.contains("ad-slot--banner");
  const label = container.dataset.adLabel || "Advertisement";
  const slotId = container.dataset.adSlot || "0000000000";

  container.innerHTML = `
    <span class="ad-placeholder-label">${label}</span>
    <span class="ad-placeholder-size">${
      isBanner ? "Sticky Bottom Banner (320x50)" : `Responsive In-Article Ad (Slot ${slotId})`
    }</span>
  `;
}

function renderLiveAd(container) {
  const slotId = container.dataset.adSlot;
  const format = container.dataset.adFormat || "auto";

  container.classList.add("ad-slot--live");

  const ins = document.createElement("ins");
  ins.className = "adsbygoogle";
  ins.style.display = "block";
  ins.dataset.adClient = ADSENSE_CONFIG.client;
  ins.dataset.adSlot = slotId;
  ins.dataset.adFormat = format;
  ins.dataset.fullWidthResponsive = "true";

  container.appendChild(ins);

  try {
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  } catch (err) {
    console.warn("AdSense failed to initialize:", err);
  }
}

function initAds() {
  const adContainers = document.querySelectorAll(".ad-slot");
  const bottomBar = document.getElementById("bottomAdBar");
  const isPreview = new URLSearchParams(window.location.search).get("preview") === "1";

  if (ADSENSE_CONFIG.useAutoAdsOnly && !isPreview) {
    adContainers.forEach((container) => {
      container.style.display = "none";
    });
    if (bottomBar) {
      bottomBar.classList.add("is-hidden");
      document.body.classList.add("bottom-ad-closed");
    }
    return;
  }

  adContainers.forEach((container) => {
    if (isPreview) {
      renderPlaceholder(container);
    } else {
      renderLiveAd(container);
    }
  });

  const closeBtn = document.getElementById("closeBottomAd");

  if (closeBtn && bottomBar) {
    closeBtn.addEventListener("click", () => {
      bottomBar.classList.add("is-hidden");
      document.body.classList.add("bottom-ad-closed");
    });
  }
}

function initChecker() {
  const brandEl = document.getElementById("checkBrand");
  const stateEl = document.getElementById("checkState");
  const resultEl = document.getElementById("checkerResult");
  if (!brandEl || !stateEl || !resultEl) return;

  const oemPolicy = {
    vivo: {
      unlock: "Blocked — Vivo & iQOO offer zero official bootloader unlock tools.",
      canUnlock: false,
    },
    asus: {
      unlock: "Discontinued — Asus shut down Zenfone 9/10 servers and offers no unlock tool for ROG Phone 8+ (post-Jan 2024).",
      canUnlock: false,
    },
    samsung: {
      unlock: "Restricted — Newer One UI builds hide OEM Unlocking; unlocking permanently trips Knox 0x1.",
      canUnlock: true,
    },
    xiaomi: {
      unlock: "Quotas — HyperOS requires Community approval, 1 device/year limit, and daily global quota.",
      canUnlock: true,
    },
    oppo: {
      unlock: "Mostly Locked — Deep Testing portals removed on most global/regional ColorOS & Realme UI models.",
      canUnlock: false,
    },
    oneplus_cn: {
      unlock: "Heavy KYC (China ColorOS) — Requires 60-day account, real-name face verification, and 7-day wait.",
      canUnlock: true,
    },
    oneplus_global: {
      unlock: "Open Hardware (Global OxygenOS) — Standard fastboot flashing unlock works, but Play Integrity still applies.",
      canUnlock: true,
    },
    motorola: {
      unlock: "Retail Only — Factory-unlocked Moto G/Edge/Razr use token portal; carrier models are permanently locked.",
      canUnlock: true,
    },
    sony: {
      unlock: "Open (With Camera Penalty) — Developer World key works on international Xperia, but wipes proprietary camera keys.",
      canUnlock: true,
    },
    pixel: {
      unlock: "Open Hardware — Standard fastboot flashing unlock works, but Play Integrity still applies.",
      canUnlock: true,
    },
  };

  function updateResult() {
    const brand = brandEl.value;
    const state = stateEl.value;
    const info = oemPolicy[brand];

    let integrity = "STRONG / DEVICE (Passes)";
    let apps = "Banking, UPI (GPay/PhonePe), Wallet, & Widevine L1 work normally.";
    let badgeClass = "pill-blue";

    if (!info.canUnlock && state !== "locked") {
      integrity = "N/A (No Official Unlock)";
      apps = "Official unlocking is not supported on this brand; unofficial exploits risk permanent hard-brick.";
      badgeClass = "pill-red";
    } else if (state === "unlocked") {
      integrity = "FAILS DEVICE & STRONG INTEGRITY";
      apps = "Banking, UPI, Google Wallet, & Gov ID apps usually block access; Widevine often drops to L3 (SD video).";
      badgeClass = "pill-red";
    } else if (state === "rooted") {
      integrity = "FAILS (Keybox Treadmill)";
      apps = "Requires Play Integrity Fix / Tricky Store modules and breaks whenever Google revokes leaked keyboxes.";
      badgeClass = "pill-amber";
    }

    resultEl.innerHTML = `
      <div class="checker-row"><strong>OEM Policy:</strong> ${info.unlock}</div>
      <div class="checker-row"><strong>Expected Play Integrity:</strong> <span class="pill ${badgeClass}">${integrity}</span></div>
      <div class="checker-row"><strong>App &amp; DRM Impact:</strong> ${apps}</div>
    `;
  }

  brandEl.addEventListener("change", updateResult);
  stateEl.addEventListener("change", updateResult);
  updateResult();
}

document.addEventListener("DOMContentLoaded", () => {
  initAds();
  initChecker();
});
