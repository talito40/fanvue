# Facebook Bulk Cancel Sent Friend Requests

Facebook has no built-in "cancel all" button on the [Sent Requests
page](https://www.facebook.com/friends/requests/sent/) - each request has to
be cancelled one by one. This script automates that by driving a real
browser through the same clicks you'd make manually.

It does **not** use any private/unofficial Facebook API and never touches
your password - you log into Facebook yourself in the browser window the
script opens, and your session is reused on future runs.

## Setup

```bash
pip install -r requirements.txt
playwright install chromium
```

## Usage

```bash
python cancel_requests.py
```

- On the first run, a Chromium window opens. If you're not already logged
  in, log into Facebook normally in that window, then switch back to the
  terminal and press Enter to continue.
- The script scrolls through your Sent Requests list and clicks "Cancel
  request" for each entry (including the confirmation popup Facebook shows),
  pausing briefly between each one, until the list is empty.
- Your login session is stored locally in `fb_user_data/` (already
  git-ignored) so you generally won't need to log in again on later runs.

### Options

| Flag | Description |
|---|---|
| `--delay SECONDS` | Pause between cancellations. Default `2.0`. |
| `--max N` | Stop after cancelling N requests instead of all of them. |
| `--headless` | Run without a visible window. Only works once you already have a logged-in session saved in `fb_user_data/`. |

Example - cancel at most 50 requests, waiting 3 seconds between each:

```bash
python cancel_requests.py --max 50 --delay 3
```

## Notes / caveats

- **Terms of Service**: Facebook's terms prohibit automating actions on the
  site. This script only performs actions you're explicitly authorized to
  do on your own account (cancelling your own sent requests), but Facebook
  may still flag rapid automated clicking and temporarily restrict the
  action. The default 2-second delay is meant to keep this reasonably
  gentle; don't lower it aggressively.
- **Selectors may drift**: Facebook's UI changes frequently and doesn't use
  stable class names. This script looks up buttons by their visible
  accessible name ("Cancel request"), which is more durable than CSS
  selectors, but if Facebook changes the wording or flow, the script may
  need small tweaks.
- **Not affiliated with Facebook/Meta.** Use at your own discretion.
