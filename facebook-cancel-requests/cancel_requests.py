#!/usr/bin/env python3
"""
Cancel all pending sent Facebook friend requests in bulk.

How it works:
  - Opens a real Chromium browser via Playwright, using a persistent
    profile so you only need to log into Facebook once.
  - Navigates to your "Sent Requests" page.
  - Repeatedly finds "Cancel request" buttons and clicks them, handling
    the confirmation dialog Facebook shows, until none are left.

This drives your own browser as you would by hand - it does not use
Facebook's private APIs and does not store your password anywhere.

Setup:
    pip install -r requirements.txt
    playwright install chromium

Usage:
    python cancel_requests.py

    Options:
      --delay SECONDS   Pause between cancellations (default: 2.0).
                         Keep this at a couple of seconds - clicking too
                         fast looks like automation and can get Facebook
                         to temporarily block the action.
      --max N           Stop after cancelling N requests.
      --headless        Run without a visible window (only useful after
                         you've already logged in once with this profile).

On the first run, a browser window opens to the Facebook login page if
you're not already logged in. Log in normally, then return to the
terminal and press Enter to continue.
"""

import argparse
import time
from pathlib import Path

from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeoutError

SENT_REQUESTS_URL = "https://www.facebook.com/friends/requests/sent/"
USER_DATA_DIR = Path(__file__).parent / "fb_user_data"

CANCEL_BUTTON_NAMES = ["Cancel request", "Cancel Request"]
CONFIRM_BUTTON_NAMES = ["Cancel request", "Cancel Request", "Confirm", "OK"]


def find_cancel_button(page):
    for name in CANCEL_BUTTON_NAMES:
        locator = page.get_by_role("button", name=name, exact=False)
        if locator.count() > 0:
            return locator.first
    return None


def dismiss_confirmation_dialog(page):
    dialog = page.get_by_role("dialog")
    if dialog.count() == 0:
        return
    for name in CONFIRM_BUTTON_NAMES:
        confirm = dialog.get_by_role("button", name=name, exact=False)
        if confirm.count() > 0:
            confirm.first.click()
            return


def cancel_all_requests(page, delay: float, max_requests) -> int:
    total_cancelled = 0
    empty_scans_in_a_row = 0

    while empty_scans_in_a_row < 3:
        if max_requests is not None and total_cancelled >= max_requests:
            break

        button = find_cancel_button(page)

        if button is None:
            # Nothing visible yet - scroll to trigger Facebook's
            # infinite-load and check again before giving up.
            page.mouse.wheel(0, 2000)
            page.wait_for_timeout(1200)
            empty_scans_in_a_row += 1
            continue

        try:
            button.scroll_into_view_if_needed()
            button.click()
        except PlaywrightTimeoutError:
            empty_scans_in_a_row += 1
            continue

        page.wait_for_timeout(400)
        dismiss_confirmation_dialog(page)

        total_cancelled += 1
        empty_scans_in_a_row = 0
        print(f"Cancelled {total_cancelled} request(s)...")
        time.sleep(delay)

    return total_cancelled


def main():
    parser = argparse.ArgumentParser(
        description="Cancel all pending sent Facebook friend requests.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument("--delay", type=float, default=2.0,
                         help="Seconds to wait between cancellations (default: 2.0)")
    parser.add_argument("--max", type=int, default=None,
                         help="Maximum number of requests to cancel (default: no limit)")
    parser.add_argument("--headless", action="store_true",
                         help="Run browser headless (requires an already logged-in profile)")
    args = parser.parse_args()

    USER_DATA_DIR.mkdir(exist_ok=True)

    with sync_playwright() as p:
        context = p.chromium.launch_persistent_context(
            str(USER_DATA_DIR),
            headless=args.headless,
            viewport={"width": 1280, "height": 900},
        )
        page = context.new_page()
        page.goto(SENT_REQUESTS_URL)

        if "login" in page.url:
            print("Not logged in. Please log into Facebook in the opened browser window,")
            print("then come back here and press Enter to continue.")
            input()
            page.goto(SENT_REQUESTS_URL)

        page.wait_for_load_state("networkidle")

        total = cancel_all_requests(page, args.delay, args.max)
        print(f"Done. Cancelled {total} sent friend request(s).")

        context.close()


if __name__ == "__main__":
    main()
