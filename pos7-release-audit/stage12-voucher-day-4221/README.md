# Pending next Tab2 LAB build — daily vouchers
Base: verified signed 42.20 commit 2ae327965a82f81687ea13bee176a28950efa084; source SHA256 1440e44022817809f87558a976b95c677c97757b27967150478d31708e42da74.

No new icon or accounting changes. The existing printReceiptsDay and printPaymentsDay shortcuts start on today, include a date selector, previous / next day and Today, and keep current Bluetooth group printing. Receipt list now provides View per row; payment list retains View/Edit/Print. Opening a voucher uses its exact saved source and ID, including returns and partner vouchers, and returns to the selected date. Existing manager-only shortcut policy and session checks remain unchanged. No data mutations, polling, or changes to unrelated screens.

Apply after the verified 42.20 patch stage, before version identity update and final build verification:

    python3 pos7-release-audit/stage12-voucher-day-4221/patch.py "$app/src/main/assets/index.html"
    TZ=Asia/Beirut node pos7-release-audit/stage12-voucher-day-4221/test_logic.cjs "$app/src/main/assets/index.html"

Expected candidate SHA before release identity bump: 9a0fd7aaddb1b9ca6135250176fa6ce0d4dd858c2e8da829045ef819c89ec0f3. The logic test passed locally against the extracted 42.20 HTML with mocked DOM and native routes. Playwright browser test prepared but not executed because the local browser executable is missing. Run it on a runner with Chromium and Playwright available (CHROME_BIN points to executable), and test the final APK on Tab2, including historical group Bluetooth print and individual preview. No new APK built in this turn. Do not overwrite Tab1 or change the original signing identity.
