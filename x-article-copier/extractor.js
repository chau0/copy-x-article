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
    const main = document.querySelector("main");

    if (!main) {
      return "";
    }

    const clone = main.cloneNode(true);

    clone.querySelectorAll("button, nav, svg, input, textarea").forEach((el) => {
      el.remove();
    });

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

    const lines = (clone.innerText || "")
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

  return [
    `# ${title}`,
    author ? `Author: ${author}` : "",
    `URL: ${url}`,
    "",
    body
  ]
    .filter(Boolean)
    .join("\n\n");
})();
