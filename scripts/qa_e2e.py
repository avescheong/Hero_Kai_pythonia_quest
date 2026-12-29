#!/usr/bin/env python3
"""Automated Playwright E2E QA Gate for Hero Kai: Pythonia Quest.

Covers:
  1. All 11 worlds geometry & runtime simulation (0 OOB chests, 0 buried mission items, finite coords).
  2. Power-stacking invariants (stag -> starlight mount exclusion; ember on boat does not hijack ride).
  3. Shrine Escape cooldown (pressing Escape closes #shrine-modal and sets shrineExitCd > 0).
  4. Hostile KAI2- save payload sanitization (prototype pollution / invalid values rejected cleanly).
  5. Accessibility & user-select: text on save/load inputs + modal dialog roles.
  6. Dual-viewport overflow check (1280x720 desktop + 390x844 mobile).
  7. dist-single/index.html standalone boot & 11-world presence.
  8. Zero console errors, zero uncaught page errors, zero failed requests across all runs.
"""

from __future__ import annotations

import base64
import json
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST_HTML = ROOT / "dist" / "index.html"
SINGLE_HTML = ROOT / "dist-single" / "index.html"

CHROMIUM_ARGS = [
    "--allow-file-access-from-files",
    "--disable-web-security",
    "--no-sandbox",
]


def resolve_chromium() -> str | None:
    candidates = [
        "/usr/bin/chromium",
        shutil.which("chromium"),
        shutil.which("chromium-browser"),
        shutil.which("google-chrome"),
    ]
    for path in candidates:
        if path and Path(path).exists():
            return path
    return None


def attach_error_collectors(page, errors: dict[str, list[str]]) -> None:
    page.on(
        "console",
        lambda msg: errors["console"].append(f"[{msg.type}] {msg.text}")
        if msg.type == "error"
        else None,
    )
    page.on("pageerror", lambda exc: errors["page"].append(str(exc)))
    page.on(
        "requestfailed",
        lambda req: errors["request"].append(f"{req.url} ({req.failure})"),
    )


def assert_true(cond: bool, label: str, detail: str = "") -> None:
    if not cond:
        suffix = f" — {detail}" if detail else ""
        raise AssertionError(f"FAIL: {label}{suffix}")
    print(f"  [PASS] {label}" + (f" ({detail})" if detail else ""))


def run_dist_checks(browser) -> None:
    assert_true(DIST_HTML.exists(), "dist/index.html exists", str(DIST_HTML))
    errors: dict[str, list[str]] = {"console": [], "page": [], "request": []}

    context = browser.new_context(viewport={"width": 1280, "height": 720})
    page = context.new_page()
    attach_error_collectors(page, errors)

    page.goto(DIST_HTML.resolve().as_uri(), wait_until="domcontentloaded")
    page.wait_for_function("() => Boolean(window.__KAI_QA__)", timeout=10000)

    # Dismiss start modal if open
    page.evaluate(
        """() => {
            const btn = document.getElementById('btn-start');
            if (btn) btn.click();
        }"""
    )
    page.wait_for_timeout(150)

    # 1. All 11 worlds geometry & runtime simulation
    worlds_meta = page.evaluate(
        """() => {
            const qa = window.__KAI_QA__;
            const worlds = qa.getWorlds();
            const results = [];
            for (let i = 0; i < worlds.length; i++) {
                qa.loadWorld(i);
                qa.step(20, 1 / 60);
                const st = qa.getState();
                const w = st.w;
                const groundY = (w.platforms || [])
                    .filter(p => p.type === 'ground')
                    .reduce((acc, p) => Math.max(acc, p.y), 460);
                const oobChests = (st.chests || []).filter(
                    c => c.x < 0 || c.x > w.worldW || c.y < 0 || c.y > 540
                );
                const buriedItems = ((st.mission && st.mission.items) || []).filter(
                    it => it.y > groundY - 6
                );
                results.push({
                    idx: i,
                    name: w.name,
                    worldW: w.worldW,
                    platforms: (st.platforms || []).length,
                    chests: (st.chests || []).length,
                    oobChests: oobChests.length,
                    buriedItems: buriedItems.length,
                    kaiFinite: Number.isFinite(st.kai.x) && Number.isFinite(st.kai.y),
                });
            }
            return results;
        }"""
    )
    assert_true(len(worlds_meta) == 11, "All 11 worlds registered", f"count={len(worlds_meta)}")
    total_oob = sum(r["oobChests"] for r in worlds_meta)
    total_buried = sum(r["buriedItems"] for r in worlds_meta)
    all_finite = all(r["kaiFinite"] and r["platforms"] > 0 and r["worldW"] > 0 for r in worlds_meta)
    assert_true(total_oob == 0, "0 out-of-bounds chests across 11 worlds", f"oob={total_oob}")
    assert_true(total_buried == 0, "0 buried mission items across 11 worlds", f"buried={total_buried}")
    assert_true(all_finite, "All 11 worlds simulate with finite Kai coordinates", "20 frames/world")

    # 2. Power-stacking invariants
    power_check = page.evaluate(
        """() => {
            const qa = window.__KAI_QA__;
            qa.loadWorld(1); // World 2 has waterBoats
            qa.grantPowerUp('stag');
            const stagBefore = qa.getState().activePower.stag;
            qa.grantPowerUp('starlight');
            const stStack = qa.getState();
            const stagWithStar = stStack.activePower.stag;
            const starActive = stStack.activePower.starlight;
            qa.grantPowerUp('capy');
            const stAfter = qa.getState();
            const stagAfterCapy = stAfter.activePower.stag;
            const capyAfter = stAfter.activePower.capy;

            // Test ember on boat: mount Kai onto boat, grant ember, step 15 frames
            let boatKept = true;
            if (stAfter.waterBoats && stAfter.waterBoats.length > 0) {
                const boat = stAfter.waterBoats[0];
                boat.riding = true;
                boat.t = 0.2;
                stAfter.kai.onBoat = boat;
                qa.grantPowerUp('ember');
                qa.step(15, 1 / 60);
                const stBoat = qa.getState();
                boatKept = Boolean(stBoat.kai.onBoat) && stBoat.activePower.ember > 0;
            }
            return { stagBefore, stagWithStar, starActive, stagAfterCapy, capyAfter, boatKept };
        }"""
    )
    assert_true(
        power_check["stagBefore"] > 0 and power_check["stagWithStar"] > 0 and power_check["starActive"] > 0,
        "Mount + helper stacking (stag + starlight)",
        f"stag={power_check['stagWithStar']}, starlight={power_check['starActive']}",
    )
    assert_true(
        power_check["stagAfterCapy"] == 0 and power_check["capyAfter"] > 0,
        "Mount mutual exclusion (stag -> capy)",
        f"stag={power_check['stagBefore']}->{power_check['stagAfterCapy']}, capy={power_check['capyAfter']}",
    )
    assert_true(power_check["boatKept"], "Ember power does not hijack active boat ride")

    # 3. Shrine Escape cooldown
    page.evaluate(
        """() => {
            const qa = window.__KAI_QA__;
            qa.loadWorld(0);
            const st = qa.getState();
            st.shrineExitCd = 0;
            const modal = document.getElementById('shrine-modal');
            modal.classList.add('open');
        }"""
    )
    page.keyboard.press("Escape")
    shrine_res = page.evaluate(
        """() => {
            const modal = document.getElementById('shrine-modal');
            const st = window.__KAI_QA__.getState();
            return {
                isOpen: modal.classList.contains('open'),
                shrineExitCd: st.shrineExitCd,
            };
        }"""
    )
    assert_true(
        (not shrine_res["isOpen"]) and shrine_res["shrineExitCd"] > 0,
        "Shrine Escape closes modal & applies cooldown",
        f"shrineExitCd={shrine_res['shrineExitCd']}",
    )

    # 4. Hostile KAI2- save payload sanitization
    hostile_payload = {
        "v": 2,
        "w": 9999,
        "coins": -999999,
        "stars": "NaN",
        "hats": ["__proto__", "constructor", "<script>alert(1)</script>"],
        "__proto__": {"polluted": True},
    }
    hostile_b64 = base64.b64encode(json.dumps(hostile_payload).encode("utf-8")).decode("ascii")
    hostile_code = f"KAI2-{hostile_b64}"

    save_res = page.evaluate(
        """(code) => {
            const saveModal = document.getElementById('save-modal');
            saveModal.classList.add('open');
            const inp = document.getElementById('save-code-in');
            inp.value = code;
            document.getElementById('btn-load-code').click();
            const polluted = ({}).polluted === true;
            const qa = window.__KAI_QA__;
            const st = qa.getState();
            const worldIdx = qa.getWorlds().indexOf(st.w);
            saveModal.classList.remove('open');
            return {
                polluted,
                worldIdx,
                coinsFinite: Number.isFinite(st.coins) && st.coins >= 0,
            };
        }""",
        hostile_code,
    )
    assert_true(not save_res["polluted"], "Hostile KAI2- save prevents prototype pollution")
    assert_true(
        0 <= save_res["worldIdx"] < 11 and save_res["coinsFinite"],
        "Hostile KAI2- save preserves valid worldIdx & non-negative coins",
        f"worldIdx={save_res['worldIdx']}",
    )

    # 5. Accessibility & user-select: text on save/load inputs + modal dialog roles
    a11y_res = page.evaluate(
        """() => {
            const outEl = document.getElementById('save-code-out');
            const inEl = document.getElementById('save-code-in');
            const outStyle = getComputedStyle(outEl);
            const inStyle = getComputedStyle(inEl);
            const dialogs = Array.from(document.querySelectorAll('.modal-backdrop'));
            const allHaveDialogRole = dialogs.length >= 6 && dialogs.every(
                d => d.getAttribute('role') === 'dialog' && d.getAttribute('aria-modal') === 'true'
            );
            return {
                outSelect: outStyle.userSelect || outStyle.webkitUserSelect,
                inSelect: inStyle.userSelect || inStyle.webkitUserSelect,
                outLabel: outEl.getAttribute('aria-label'),
                inLabel: inEl.getAttribute('aria-label'),
                dialogCount: dialogs.length,
                allHaveDialogRole,
            };
        }"""
    )
    assert_true(
        a11y_res["outSelect"] == "text" and a11y_res["inSelect"] == "text",
        "Save/load inputs allow user-select: text",
        f"out={a11y_res['outSelect']}, in={a11y_res['inSelect']}",
    )
    assert_true(
        a11y_res["allHaveDialogRole"] and bool(a11y_res["outLabel"]) and bool(a11y_res["inLabel"]),
        "Modals have role=dialog/aria-modal and inputs have aria-labels",
        f"dialogs={a11y_res['dialogCount']}",
    )

    # 6. Dual-viewport overflow check (1280x720 desktop + 390x844 mobile)
    for vw, vh, tag in [(1280, 720, "desktop"), (390, 844, "mobile")]:
        page.set_viewport_size({"width": vw, "height": vh})
        page.wait_for_timeout(120)
        vp_res = page.evaluate(
            """() => {
                const canvas = document.querySelector('canvas');
                const rect = canvas ? canvas.getBoundingClientRect() : { width: 0, height: 0 };
                return {
                    scrollW: document.documentElement.scrollWidth,
                    innerW: window.innerWidth,
                    canvasW: Math.round(rect.width),
                    canvasH: Math.round(rect.height),
                };
            }"""
        )
        assert_true(
            vp_res["scrollW"] <= vp_res["innerW"] + 1 and vp_res["canvasW"] > 0 and vp_res["canvasH"] > 0,
            f"Viewport {tag} ({vw}x{vh}) zero horizontal overflow & live canvas",
            f"scrollW={vp_res['scrollW']}/{vp_res['innerW']}, canvas={vp_res['canvasW']}x{vp_res['canvasH']}",
        )

    assert_true(len(errors["console"]) == 0, "dist/ 0 console errors", "; ".join(errors["console"]))
    assert_true(len(errors["page"]) == 0, "dist/ 0 page errors", "; ".join(errors["page"]))
    assert_true(len(errors["request"]) == 0, "dist/ 0 failed requests", "; ".join(errors["request"]))
    context.close()


def run_single_checks(browser) -> None:
    assert_true(SINGLE_HTML.exists(), "dist-single/index.html exists", str(SINGLE_HTML))
    errors: dict[str, list[str]] = {"console": [], "page": [], "request": []}

    context = browser.new_context(viewport={"width": 1280, "height": 720})
    page = context.new_page()
    attach_error_collectors(page, errors)

    page.goto(SINGLE_HTML.resolve().as_uri(), wait_until="domcontentloaded")
    page.wait_for_function("() => Boolean(window.__KAI_QA__)", timeout=10000)

    single_res = page.evaluate(
        """() => {
            const qa = window.__KAI_QA__;
            const worlds = qa.getWorlds();
            qa.loadWorld(0);
            qa.step(10, 1 / 60);
            const st = qa.getState();
            return {
                worldsCount: worlds.length,
                kaiFinite: Number.isFinite(st.kai.x) && Number.isFinite(st.kai.y),
            };
        }"""
    )
    assert_true(
        single_res["worldsCount"] == 11 and single_res["kaiFinite"],
        "dist-single/index.html boots all 11 worlds & steps cleanly",
        f"worlds={single_res['worldsCount']}",
    )
    assert_true(len(errors["console"]) == 0, "dist-single/ 0 console errors", "; ".join(errors["console"]))
    assert_true(len(errors["page"]) == 0, "dist-single/ 0 page errors", "; ".join(errors["page"]))
    assert_true(len(errors["request"]) == 0, "dist-single/ 0 failed requests", "; ".join(errors["request"]))
    context.close()


def main() -> int:
    chromium_path = resolve_chromium()
    print(f"Running Playwright E2E QA Gate via {chromium_path or 'Playwright managed Chromium'} ...")
    with sync_playwright() as p:
        launch_kwargs = {"headless": True, "args": CHROMIUM_ARGS}
        if chromium_path:
            launch_kwargs["executable_path"] = chromium_path
        browser = p.chromium.launch(**launch_kwargs)
        try:
            print("[1/2] Checking dist/index.html ...")
            run_dist_checks(browser)
            print("[2/2] Checking dist-single/index.html ...")
            run_single_checks(browser)
        finally:
            browser.close()
    print("ALL E2E QA GATE CHECKS PASSED!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
