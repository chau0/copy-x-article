# X Article Copier

A small Chrome extension that copies the currently open X/Twitter article as Markdown.

## Install

1. Open Chrome.
2. Go to `chrome://extensions`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the `x-article-copier` folder from this repository.

## Run

1. Open an X/Twitter article manually in Chrome.
2. Click the **X Article Copier** extension icon.
3. Click **Copy current X article**.
4. The visible article text is copied to your clipboard as Markdown.

## Notes

- The extension only reads the active tab after you click it.
- It works on `https://x.com/*` and `https://twitter.com/*`.
- X changes its HTML often, so the extractor may need updates if copying stops working.
