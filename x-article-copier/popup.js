const copyBtn = document.getElementById("copyBtn");
const statusEl = document.getElementById("status");

copyBtn.addEventListener("click", async () => {
  try {
    copyBtn.disabled = true;
    statusEl.textContent = "Reading current tab...";

    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });

    if (!tab || !tab.id) {
      throw new Error("No active tab found.");
    }

    if (!tab.url || (!tab.url.includes("x.com") && !tab.url.includes("twitter.com"))) {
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
  } finally {
    copyBtn.disabled = false;
  }
});
