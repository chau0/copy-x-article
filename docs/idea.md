Yes. Build the first version as a **one-click active-tab copier**.

It will do this:

```text
You open one X article manually
        ↓
Click extension icon
        ↓
Extension reads only the current tab
        ↓
Extracts visible article text
        ↓
Copies Markdown to clipboard
```

Chrome’s `activeTab` permission gives temporary access to the current tab after the user clicks the extension, and `chrome.scripting` lets the extension inject code into that tab at runtime. ([Chrome for Developers][1])

## 1. Create folder

Create this folder:

```text
x-article-copier/
├─ manifest.json
├─ popup.html
├─ popup.js
└─ extractor.js
```

## 2. `manifest.json`

```json
{
  "manifest_version": 3,
  "name": "X Article Copier",
  "version": "0.1.0",
  "description": "Copy the currently open X article as Markdown.",
  "permissions": ["activeTab", "scripting", "clipboardWrite"],
  "host_permissions": [
    "https://x.com/*",
    "https://twitter.com/*"
  ],
  "action": {
    "default_popup": "popup.html",
    "default_title": "Copy X Article"
  }
}
```

## 3. `popup.html`

```html
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      body {
        width: 260px;
        font-family: Arial, sans-serif;
        padding: 12px;
      }

      button {
        width: 100%;
        padding: 10px;
        font-size: 14px;
        cursor: pointer;
      }

      #status {
        margin-top: 10px;
        font-size: 13px;
        color: #555;
        white-space: pre-wrap;
      }
    </style>
  </head>
  <body>
    <button id="copyBtn">Copy current X article</button>
    <div id="status"></div>

    <script src="popup.js"></script>
  </body>
</html>
```

## 4. `popup.js`

```js
const copyBtn = document.getElementById("copyBtn");
const statusEl = document.getElementById("status");

copyBtn.addEventListener("click", async () => {
  try {
    statusEl.textContent = "Reading current tab...";

    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });

    if (!tab || !tab.id) {
      throw new Error("No active tab found.");
    }

    if (!tab.url.includes("x.com") && !tab.url.includes("twitter.com")) {
      throw new Error("Please open an X article page first.");
    }

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["extractor.js"]
    });

    const articleMarkdown = results?.[0]?.result;

    if (!articleMarkdown || articleMarkdown.trim().length < 50) {
      throw new Error("Could not find enough article text on this page.");
    }

    await navigator.clipboard.writeText(articleMarkdown);

    statusEl.textContent = "Copied article to clipboard.";
  } catch (error) {
    statusEl.textContent = `Error: ${error.message}`;
  }
});
```

## 5. `extractor.js`

```js
(() => {
  function cleanText(text) {
    return text
      .replace(/\r/g, "")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/[ \t]{2,}/g, " ")
      .trim();
  }

  function getCurrentUrl() {
    return window.location.href;
  }

  function getTitle() {
    const h1 = document.querySelector("h1");
    if (h1 && h1.innerText.trim()) {
      return cleanText(h1.innerText);
    }

    const title = document.title.replace(" / X", "").replace(" / Twitter", "");
    return cleanText(title || "X Article");
  }

  function getAuthor() {
    const userName =
      document.querySelector('[data-testid="User-Name"]')?.innerText ||
      document.querySelector('a[href^="/"] div[dir="ltr"]')?.innerText ||
      "";

    return cleanText(userName);
  }

  function getMainArticleText() {
    // X long-form articles often render inside the main region.
    const main = document.querySelector("main");

    if (!main) {
      return "";
    }

    // Remove buttons, nav, SVG icons, and noisy controls from copied text.
    const clone = main.cloneNode(true);

    clone.querySelectorAll("button, nav, svg, input, textarea").forEach((el) => {
      el.remove();
    });

    let text = clone.innerText || "";

    // Basic cleanup for common X UI noise.
    const noiseLines = new Set([
      "Post",
      "Reply",
      "Repost",
      "Like",
      "Share",
      "Subscribe",
      "Follow",
      "Following",
      "Log in",
      "Sign up",
      "What’s happening",
      "Who to follow"
    ]);

    const lines = text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .filter((line) => !noiseLines.has(line));

    return cleanText(lines.join("\n"));
  }

  const title = getTitle();
  const author = getAuthor();
  const url = getCurrentUrl();
  const body = getMainArticleText();

  const markdown = [
    `# ${title}`,
    author ? `Author: ${author}` : "",
    `URL: ${url}`,
    "",
    body
  ]
    .filter(Boolean)
    .join("\n\n");

  return markdown;
})();
```

## 6. Load it in Chrome

Open Chrome and go to:

```text
chrome://extensions
```

Then:

```text
Enable Developer mode
↓
Click "Load unpacked"
↓
Select the x-article-copier folder
↓
Open an X article
↓
Click the extension icon
↓
Click "Copy current X article"
```

## Important behavior

This extension does **not** scrape profiles, search X, open many pages, bypass login, or collect hidden/private content. It only copies text from the active tab after you manually open the article. That keeps it much simpler and safer.

One likely problem: X changes its HTML often. So the extractor may need small fixes later. The most stable strategy is not to depend too much on exact class names; use broad selectors like `main`, `article`, `h1`, and `data-testid` where available.

[1]: https://developer.chrome.com/docs/extensions/reference/permissions-list?utm_source=chatgpt.com "Permissions - Chrome for Developers"

