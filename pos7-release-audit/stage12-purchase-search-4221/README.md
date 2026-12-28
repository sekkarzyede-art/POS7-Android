# Pending next Tab2 LAB build — purchase search text visibility

Tab2 screenshot: typed purchase-item query is hidden by the result list. In 42.20 the compact purchase search wrapper has min-height:0 and defaults to shrinking as a flex child, while its child input is 44px. The correction fixes the wrapper's minimum height, prevents shrinking, and makes only the result list fill and scroll in the remaining space. Scope: #purchase.r419-ready; sales, result filtering, barcode, cart, keyboard, product editor, accounting, storage and other JS are unchanged.

Apply after the pending voucher-day patch, before release identity bump:
    python3 pos7-release-audit/stage12-purchase-search-4221/patch.py "$app/src/main/assets/index.html"
    TZ=Asia/Beirut node pos7-release-audit/stage12-voucher-day-4221/test_logic.cjs "$app/src/main/assets/index.html"
    python3 pos7-release-audit/stage12-purchase-search-4221/browser_fixture.py "$app/src/main/assets/index.html" /tmp/purchase-search.html

Combined candidate SHA256 (before release identity bump): f12f433c714e1318b962b5beea48796bab182499cd038cb78ed36a1ee8305306. Local byte comparison confirmed only the scoped CSS changed, all scripts unchanged; the previous voucher test still passes. Browser fixture prepared but not run locally because Chromium binary is absent. Run fixture with actual Chromium (e.g. 800x1280 then reduced height, virtual-time budget 3000; require body data-test-result="pass"). Check device keyboard, query after typing Arabic first letters, scroll results, select and scan barcode. No APK built yet; leave Tab1 untouched.
