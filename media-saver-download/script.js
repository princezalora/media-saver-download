(() => {
  const icon = (name) => {
    const icons = {
      download: '<svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      arrow: '<svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      link: '<svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      arrowRight: '<svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      check: '<svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4 10-10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      privacy: '<svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 5 6v5c0 4.6 2.9 8.2 7 10 4.1-1.8 7-5.4 7-10V6l-7-3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 12h6M12 9v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
      heart: '<svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      instagram: '<svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="#fff" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="#fff"/></svg>',
      tiktok: '<svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.2 3c.2 2.2 1.5 3.5 3.7 3.7v3.1a7.7 7.7 0 0 1-3.7-1v6.3a5.1 5.1 0 1 1-4.4-5v3.2a2.1 2.1 0 1 0 1.3 2V3h3.1Z" fill="currentColor"/><path d="M14.2 3c.2 2.2 1.5 3.5 3.7 3.7" fill="none" stroke="#25f4ee" stroke-width=".8"/><path d="M10.1 13.3a2.1 2.1 0 1 0 1.2 1.9" fill="none" stroke="#fe2c55" stroke-width=".8"/></svg>',
      facebook: '<svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.7 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.6v3h2.7v8h3.4Z" fill="#fff"/></svg>',
      x: '<svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.5 22H3.4l7.2-8.3L2.8 2h6.4l4.4 5.8L18.9 2Zm-1.1 17.9h1.7L8.1 4H6.3l11.5 15.9Z" fill="#fff"/></svg>',
      youtube: '<svg class="icon-svg" viewBox="0 0 24 16" aria-hidden="true"><rect x="1" y="1" width="22" height="14" rx="4" fill="#f00"/><path d="m10 5 5 3-5 3V5Z" fill="#fff"/></svg>',
    };
    return icons[name] || "";
  };

  const favicon = document.createElement("link");
  favicon.rel = "icon";
  favicon.type = "image/svg+xml";
  const scriptSource = document.querySelector('script[src$="script.js"]')?.getAttribute("src") || "script.js";
  favicon.href = scriptSource.replace("script.js", "favicon.svg");
  document.head.append(favicon);

  const isFilePreview = window.location.protocol === "file:";
  if (isFilePreview) {
    document.querySelectorAll('a[href$="/"]').forEach((link) => {
      link.href += "index.html";
    });
  }

  document.querySelectorAll(".brand-mark").forEach((node) => { node.innerHTML = icon("download"); });
  document.querySelectorAll(".proof-icon").forEach((node) => { node.innerHTML = icon("check"); });
  document.querySelectorAll(".link-icon").forEach((node) => { node.innerHTML = icon("link"); });
  document.querySelectorAll(".eyebrow-dot").forEach((node) => { node.innerHTML = ""; });
  const platformIcon = (platform) => platform === "Instagram" ? "instagram" : platform === "TikTok" ? "tiktok" : platform === "Facebook" ? "facebook" : platform === "X / Twitter" || platform === "X" ? "x" : "youtube";
  const platformClass = {
    Instagram: "instagram",
    TikTok: "tiktok",
    Facebook: "facebook",
    "X / Twitter": "x-logo",
    YouTube: "youtube"
  };
  document.querySelectorAll(".platform-symbol").forEach((node) => {
    const platform = node.classList.contains("instagram") ? "Instagram" : node.classList.contains("tiktok") ? "TikTok" : node.classList.contains("facebook") ? "Facebook" : node.classList.contains("x-logo") ? "X" : "YouTube";
    node.innerHTML = icon(platformIcon(platform));
  });
  document.querySelectorAll(".page-hero .eyebrow").forEach((node) => {
    const platform = document.body.dataset.platform;
    if (platform) node.innerHTML = `${icon(platformIcon(platform))}<span aria-hidden="true">&nbsp;</span>${platform} links`;
  });
  document.querySelectorAll(".card-icon").forEach((node) => {
    const platform = document.body.dataset.platform;
    if (platform) node.classList.add(platformClass[platform]);
    node.innerHTML = platform ? icon(platformIcon(platform)) : icon("arrow");
  });
  document.querySelectorAll(".feature-icon").forEach((node, index) => {
    node.innerHTML = icon(index === 0 ? "arrow" : index === 1 ? "privacy" : "heart");
  });
  document.querySelectorAll(".primary-button [aria-hidden]").forEach((node) => {
    node.innerHTML = icon("download");
  });
  document.querySelectorAll(".text-link > span, .secondary-button > span").forEach((node) => {
    node.innerHTML = icon("arrowRight");
  });

  const platformRoutes = {
    Instagram: "instagram-downloader/",
    TikTok: "tiktok-downloader/",
    Facebook: "facebook-downloader/",
    "X / Twitter": "x-downloader/",
    YouTube: "youtube-downloader/"
  };
  const mediaPattern = /\.(mp4|m4v|mov|webm|mp3|m4a|aac|ogg|wav|jpg|jpeg|png|gif|webp|avif)(?:$|[?#])/i;

  document.querySelectorAll(".current-year").forEach((node) => {
    node.textContent = new Date().getFullYear();
  });

  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".nav");
  menuButton?.addEventListener("click", () => {
    const expanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!expanded));
    menuButton.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
    navigation?.classList.toggle("is-open", !expanded);
  });
  navigation?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuButton?.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
    });
  });

  function identifyPlatform(hostname) {
    const host = hostname.toLowerCase().replace(/^www\./, "");
    if (/(^|\.)instagram\.com$/.test(host)) return "Instagram";
    if (/(^|\.)tiktok\.com$/.test(host)) return "TikTok";
    if (/(^|\.)facebook\.com$/.test(host) || host === "fb.watch") return "Facebook";
    if (/(^|\.)x\.com$/.test(host) || /(^|\.)twitter\.com$/.test(host) || host === "t.co") return "X / Twitter";
    if (/(^|\.)youtube\.com$/.test(host) || host === "youtu.be") return "YouTube";
    return null;
  }

  function safeWebUrl(value) {
    try {
      const url = new URL(value);
      if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return null;
      if (url.hostname.length > 253 || !url.hostname.includes(".")) return null;
      return url;
    } catch {
      return null;
    }
  }

  function mediaFormat(url) {
    const match = mediaPattern.exec(`${url.pathname}${url.search}${url.hash}`);
    return match ? match[1].toUpperCase() : "Original";
  }

  function mediaFilename(url, format) {
    const pathFilename = url.pathname.split("/").pop() || "media";
    let filename = pathFilename;
    try {
      filename = decodeURIComponent(pathFilename);
    } catch {
      // Keep the encoded path segment when it contains malformed escapes.
    }
    filename = filename.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_").replace(/[. ]+$/, "").slice(0, 180) || "media";
    const extension = `.${format.toLowerCase()}`;
    return filename.toLowerCase().endsWith(extension) ? filename : `${filename}${extension}`;
  }

  async function downloadMedia(url, format) {
    const response = await fetch(url.href, { credentials: "omit" });
    if (!response.ok) throw new Error(`The media server responded with ${response.status}.`);
    const blob = await response.blob();
    if (!blob.size) throw new Error("The media file is empty.");

    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = mediaFilename(url, format);
    anchor.hidden = true;
    document.body.append(anchor);
    try {
      anchor.click();
    } finally {
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    }
  }

  function showMessage(result, kind, title, message, link) {
    result.replaceChildren();
    const heading = document.createElement("strong");
    heading.textContent = title;
    const copy = document.createElement("span");
    copy.textContent = message;
    result.append(heading, copy);
    if (link) {
      const anchor = document.createElement("a");
      anchor.href = link.href;
      const label = link.label.replace(/[↗→]\s*$/, "").trim();
      anchor.innerHTML = `${label}${icon("arrow")}`;
      if (link.external) {
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
      }
      result.append(anchor);
    }
    result.className = `result visible ${kind}`;
    result.hidden = false;
  }

  document.querySelectorAll(".download-form").forEach((form) => {
    const input = form.querySelector('input[name="url"]');
    const result = form.closest(".download-card")?.querySelector(".result");
    const submitButton = form.querySelector('[type="submit"]');
    const clearButton = form.querySelector(".clear-button");
    const pagePlatform = document.body.dataset.platform || null;
    if (!input || !result || !submitButton) return;

    const updateClearButton = () => {
      if (clearButton) clearButton.hidden = !input.value;
    };
    const resetResult = () => {
      result.hidden = true;
      result.className = "result";
      result.replaceChildren();
    };
    const params = new URLSearchParams(window.location.search || window.location.hash.slice(1));
    const initialUrl = params.get("url");
    if (initialUrl) {
      input.value = initialUrl;
      updateClearButton();
      window.history.replaceState({}, "", window.location.pathname);
    }
    input.addEventListener("input", () => {
      updateClearButton();
      resetResult();
    });
    clearButton?.addEventListener("click", () => {
      input.value = "";
      updateClearButton();
      resetResult();
      input.focus();
    });
    form.querySelector(".paste-button")?.addEventListener("click", async () => {
      if (!navigator.clipboard?.readText) {
        input.focus();
        showMessage(result, "info", "Paste your link", "Use your device’s paste shortcut to add a copied URL.");
        return;
      }
      try {
        const text = (await navigator.clipboard.readText()).trim();
        if (!text) {
          showMessage(result, "info", "Clipboard is empty", "Copy a media link, then try pasting again.");
          return;
        }
        input.value = text;
        updateClearButton();
        resetResult();
        input.focus();
      } catch {
        input.focus();
        showMessage(result, "info", "Paste your link", "Clipboard access was unavailable. Use your device’s paste shortcut instead.");
      }
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const url = safeWebUrl(input.value.trim());
      if (!url) {
        showMessage(result, "error", "That link doesn’t look right", "Enter a complete public http or https URL without a username or password.");
        input.focus();
        return;
      }
      if (url.href.length > 2048) {
        showMessage(result, "error", "Link is too long", "Please use a shorter media URL.");
        input.focus();
        return;
      }

      submitButton.disabled = true;
      submitButton.classList.add("is-loading");
      submitButton.querySelector("span").textContent = pagePlatform === "Facebook" ? "Processing…" : "Preparing…";
      result.hidden = true;
      await new Promise((resolve) => window.setTimeout(resolve, 180));
      const platform = identifyPlatform(url.hostname);

      if (platform && !pagePlatform) {
        const route = isFilePreview ? `${platformRoutes[platform]}index.html` : platformRoutes[platform];
        window.location.assign(`${route}#url=${encodeURIComponent(url.href)}`);
        return;
      }
      if (platform && pagePlatform && platform !== pagePlatform) {
        const route = isFilePreview ? `../${platformRoutes[platform]}index.html` : `../${platformRoutes[platform]}`;
        showMessage(result, "error", `That’s a ${platform} link`, "Use the matching platform page for the right guidance.", { href: route, label: `Go to ${platform} page` });
      } else if (platform === "Instagram" || platform === "Facebook") {
        const route = `${pagePlatform ? "../" : ""}download.html#url=${encodeURIComponent(url.href)}`;
        window.location.assign(route);
        return;
      } else if (platform) {
        showMessage(result, "info", `${platform} link recognized`, "This static site has no authorized media provider connected, so it cannot retrieve a post or show made-up quality options. Use the platform’s official save or download options for content you’re allowed to keep.", { href: url.href, label: "Open the original post ↗", external: true });
      } else if (mediaPattern.test(`${url.pathname}${url.search}${url.hash}`)) {
        const route = `${pagePlatform ? "../" : ""}download.html#url=${encodeURIComponent(url.href)}`;
        window.location.assign(route);
      } else {
        showMessage(result, "error", "Unsupported link", "Use a public link from a supported platform or a direct image, video, or audio file URL.");
      }

      submitButton.disabled = false;
      submitButton.classList.remove("is-loading");
      submitButton.querySelector("span").textContent = "Download";
    });

    if (initialUrl) form.requestSubmit();
  });

  const downloadButton = document.querySelector("[data-download-button]");
  if (downloadButton) {
    const result = document.querySelector("[data-download-result]");
    const formatOption = document.querySelector("[data-format-option]");
    const formatLabel = document.querySelector("[data-format-label]");
    const filenameLabel = document.querySelector("[data-filename-label]");
    const metaOptions = document.querySelector("[data-meta-options]");
    const hashParams = new URLSearchParams(window.location.hash.slice(1));
    const source = safeWebUrl(hashParams.get("url") || "");
    const supportedMedia = source && source.href.length <= 2048 && mediaPattern.test(`${source.pathname}${source.search}${source.hash}`);

    if (!result || !formatOption || !formatLabel || !filenameLabel || !metaOptions) return;
    const authError = hashParams.get("error");
    if (authError) {
      downloadButton.disabled = true;
      showMessage(result, "error", "Meta sign-in failed", authError);
    } else if (supportedMedia) {
      const format = mediaFormat(source);
      formatLabel.textContent = format;
      filenameLabel.textContent = mediaFilename(source, format);
      formatOption.hidden = false;
      downloadButton.disabled = false;
      downloadButton.addEventListener("click", async () => {
        downloadButton.disabled = true;
        downloadButton.classList.add("is-loading");
        downloadButton.querySelector("span").textContent = "Downloading…";
        result.hidden = true;
        try {
          await downloadMedia(source, format);
          showMessage(result, "success", "Download started", "Your original media file is being saved.", { href: source.href, label: "Open source media ↗", external: true });
        } catch (error) {
          const detail = error instanceof Error ? error.message : "An unexpected browser error occurred.";
          showMessage(result, "error", "Download couldn’t start", `The media server may block browser downloads. ${detail}`, { href: source.href, label: "Open source media ↗", external: true });
        } finally {
          downloadButton.disabled = false;
          downloadButton.classList.remove("is-loading");
          downloadButton.querySelector("span").textContent = `Download ${format}`;
        }
      });
      downloadButton.querySelector("span").textContent = `Download ${format}`;
    } else if (source && ["Instagram", "Facebook"].includes(identifyPlatform(source.hostname))) {
      downloadButton.disabled = true;
      downloadButton.hidden = true;
      formatOption.hidden = true;
      metaOptions.hidden = false;
      showMessage(result, "info", "Checking connected media", "Only media from your connected Instagram professional accounts or Facebook Pages can be resolved.");
      fetch("/api/meta/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: source.href })
      }).then(async (response) => {
        const data = response.headers.get("Content-Type")?.includes("application/json")
          ? await response.json()
          : { error: "The Meta media service is unavailable. Deploy the Cloudflare Pages Functions and configure the Meta app." };
        if (response.status === 401) {
          showMessage(result, "info", "Connect your Meta account", "Sign in with Meta to access media owned by your connected accounts.", {
            href: `/api/meta/auth?url=${encodeURIComponent(source.href)}`,
            label: "Connect Meta account"
          });
          return;
        }
        if (!response.ok) throw new Error(data.error || `Media lookup failed with status ${response.status}.`);
        if (!Array.isArray(data.items) || data.items.length === 0) throw new Error("No downloadable media was returned for this link.");

        result.hidden = true;
        result.className = "result";
        result.replaceChildren();
        metaOptions.replaceChildren();
        data.items.forEach((item, index) => {
          const option = document.createElement("div");
          option.className = "format-option";
          const badge = document.createElement("span");
          badge.className = "format-badge";
          badge.textContent = item.format;
          const copy = document.createElement("span");
          copy.className = "format-copy";
          const label = document.createElement("strong");
          label.textContent = data.items.length > 1 ? `Media ${index + 1}` : "Original file";
          const filename = document.createElement("span");
          filename.textContent = item.filename;
          copy.append(label, filename);
          const link = document.createElement("a");
          link.className = "primary-button";
          link.href = item.downloadUrl;
          const linkLabel = document.createElement("span");
          linkLabel.textContent = `Download ${item.format}`;
          link.append(linkLabel);
          option.append(badge, copy, link);
          metaOptions.append(option);
        });
        const logoutForm = document.createElement("form");
        logoutForm.className = "disconnect-form";
        logoutForm.method = "post";
        logoutForm.action = "/api/meta/logout";
        const logoutButton = document.createElement("button");
        logoutButton.className = "back-link";
        logoutButton.type = "submit";
        logoutButton.textContent = "Disconnect Meta account";
        logoutForm.append(logoutButton);
        metaOptions.append(logoutForm);
      }).catch((error) => {
        showMessage(result, "error", "Media lookup failed", error instanceof Error ? error.message : "An unexpected error occurred.");
      });
    } else {
      downloadButton.disabled = true;
      downloadButton.hidden = true;
      formatOption.hidden = true;
      const platform = source && identifyPlatform(source.hostname);
      const message = platform
        ? `${platform} downloads are not available through this site’s authorized integrations.`
        : "Return to the downloader and enter a direct media file or supported Instagram or Facebook link.";
      showMessage(result, "error", source ? "Unsupported media link" : "No media link found", message, { href: "./", label: "Return to downloader" });
    }
  }
})();
