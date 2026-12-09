(function () {
  "use strict";

  var isZh = (document.documentElement.lang || "").toLowerCase().indexOf("zh") === 0;
  var UI = isZh
    ? {
        tocTitle: "目录",
        copy: "复制",
        copied: "已复制",
        showBibtex: "显示 BibTeX",
        hideBibtex: "收起 BibTeX",
        copyBibtex: "复制 BibTeX",
        allArticles: function (n) {
          return "当前显示全部 " + n + " 篇文章";
        },
        filteredArticles: function (n, tag) {
          return "当前显示 " + n + " 篇含 #" + tag + " 标签的文章";
        }
      }
    : {
        tocTitle: "On this page",
        copy: "Copy",
        copied: "Copied",
        showBibtex: "Show BibTeX",
        hideBibtex: "Hide BibTeX",
        copyBibtex: "Copy BibTeX",
        allArticles: function (n) {
          return "Showing all " + n + " articles";
        },
        filteredArticles: function (n, tag) {
          return (
            "Showing " +
            n +
            " article" +
            (n === 1 ? "" : "s") +
            " tagged #" +
            tag
          );
        }
      };

  function ready(fn) {
    if (document.readyState !== "loading") {
      fn();
    } else {
      document.addEventListener("DOMContentLoaded", fn);
    }
  }

  function initReadingProgress() {
    var bar = document.getElementById("reading-progress");
    if (!bar) return;

    var ticking = false;
    function update() {
      ticking = false;
      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      bar.style.transform = "scaleX(" + pct.toFixed(4) + ")";
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  function slugify(text) {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\u4e00-\u9fa5\s-]/g, "")
      .replace(/\s+/g, "-");
  }

  function initPostToc() {
    var tocContainer = document.getElementById("post-toc");
    var content = document.querySelector(".page--post .page__content");
    if (!tocContainer || !content) return;

    var headings = content.querySelectorAll("h2, h3");
    var h2Count = 0;
    for (var i = 0; i < headings.length; i++) {
      if (headings[i].tagName === "H2") h2Count++;
    }
    if (h2Count < 2) return;

    var label = document.createElement("div");
    label.className = "post-toc__label";
    label.textContent = UI.tocTitle;

    var nav = document.createElement("nav");
    nav.className = "post-toc__nav";
    var list = document.createElement("ul");
    list.className = "post-toc__list";

    var linksById = {};
    var seenIds = {};

    for (var j = 0; j < headings.length; j++) {
      var h = headings[j];
      if (!h.id) {
        var base = slugify(h.textContent) || "section-" + j;
        var candidate = base;
        var idx = 1;
        while (seenIds[candidate] || document.getElementById(candidate)) {
          candidate = base + "-" + idx++;
        }
        h.id = candidate;
      }
      seenIds[h.id] = true;

      var li = document.createElement("li");
      li.className =
        h.tagName === "H3"
          ? "post-toc__item post-toc__item--sub"
          : "post-toc__item";

      var a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = h.textContent;
      li.appendChild(a);
      list.appendChild(li);
      linksById[h.id] = a;
    }

    nav.appendChild(list);
    tocContainer.appendChild(label);
    tocContainer.appendChild(nav);
    tocContainer.hidden = false;

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          for (var k = 0; k < entries.length; k++) {
            if (entries[k].isIntersecting) {
              var id = entries[k].target.id;
              Object.keys(linksById).forEach(function (key) {
                linksById[key].classList.toggle("is-active", key === id);
              });
            }
          }
        },
        { rootMargin: "-80px 0px -65% 0px", threshold: 0 }
      );
      for (var m = 0; m < headings.length; m++) {
        observer.observe(headings[m]);
      }
    }
  }

  function formatLangLabel(raw) {
    if (!raw) return "Code";
    var map = {
      py: "Python",
      python: "Python",
      sql: "SQL",
      yaml: "YAML",
      yml: "YAML",
      bash: "Bash",
      sh: "Shell",
      shell: "Shell",
      json: "JSON",
      js: "JavaScript",
      javascript: "JavaScript",
      ts: "TypeScript",
      typescript: "TypeScript",
      rust: "Rust",
      cpp: "C++",
      plaintext: "Text",
      text: "Text"
    };
    var lower = raw.toLowerCase();
    return map[lower] || raw.toUpperCase();
  }

  function fallbackCopy(text) {
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "0";
        ta.style.left = "-9999px";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        document.execCommand("copy");
        document.body.removeChild(ta);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopy(text);
      });
    }
    return fallbackCopy(text);
  }

  function initCodeToolbars() {
    var blocks = document.querySelectorAll(
      ".page__content div.highlighter-rouge, .page__content figure.highlight"
    );
    for (var i = 0; i < blocks.length; i++) {
      var block = blocks[i];
      if (block.querySelector(".code-toolbar")) continue;

      var lang = "";
      var classes = block.className.split(/\s+/);
      for (var c = 0; c < classes.length; c++) {
        if (classes[c].indexOf("language-") === 0) {
          lang = classes[c].slice("language-".length);
          break;
        }
      }

      var toolbar = document.createElement("div");
      toolbar.className = "code-toolbar";

      var langEl = document.createElement("span");
      langEl.className = "code-toolbar__lang";
      langEl.textContent = formatLangLabel(lang);

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "code-toolbar__copy";
      btn.textContent = UI.copy;

      (function (codeContainer, copyBtn) {
        copyBtn.addEventListener("click", function () {
          var codeEl = codeContainer.querySelector("pre code") || codeContainer.querySelector("pre");
          var text = codeEl ? (codeEl.innerText || codeEl.textContent || "") : "";
          copyText(text).then(function () {
            copyBtn.textContent = UI.copied;
            copyBtn.classList.add("is-copied");
            copyBtn.setAttribute("data-copied", "true");
            window.setTimeout(function () {
              copyBtn.textContent = UI.copy;
              copyBtn.classList.remove("is-copied");
              copyBtn.removeAttribute("data-copied");
            }, 1800);
          });
        });
      })(block, btn);

      toolbar.appendChild(langEl);
      toolbar.appendChild(btn);
      block.insertBefore(toolbar, block.firstChild);
    }
  }

  function initBlogFilters() {
    var filterButtons = document.querySelectorAll("[data-blog-filter]");
    var cards = document.querySelectorAll(".blog-card[data-tags]");
    var statusEl = document.getElementById("blog-filter-status");
    if (!filterButtons.length || !cards.length) return;

    function applyFilter(tag) {
      var normalized = (tag || "all").toLowerCase();
      var visible = 0;

      for (var i = 0; i < cards.length; i++) {
        var cardTags = (cards[i].getAttribute("data-tags") || "")
          .toLowerCase()
          .split(/\s+/);
        var match = normalized === "all" || cardTags.indexOf(normalized) !== -1;
        cards[i].hidden = !match;
        if (match) visible++;
      }

      for (var j = 0; j < filterButtons.length; j++) {
        var btnTag = (filterButtons[j].getAttribute("data-blog-filter") || "").toLowerCase();
        var active = btnTag === normalized;
        filterButtons[j].classList.toggle("is-active", active);
        filterButtons[j].setAttribute("aria-pressed", active ? "true" : "false");
      }

      if (statusEl) {
        statusEl.textContent =
          normalized === "all"
            ? UI.allArticles(visible)
            : UI.filteredArticles(visible, normalized);
      }
    }

    for (var k = 0; k < filterButtons.length; k++) {
      filterButtons[k].addEventListener("click", function () {
        var selected = this.getAttribute("data-blog-filter");
        applyFilter(selected);
        if (window.history && window.history.replaceState) {
          var url = new URL(window.location.href);
          if (selected === "all") {
            url.searchParams.delete("tag");
          } else {
            url.searchParams.set("tag", selected);
          }
          window.history.replaceState({}, "", url.toString());
        }
      });
    }

    var inlineTagButtons = document.querySelectorAll("[data-filter-tag]");
    for (var m = 0; m < inlineTagButtons.length; m++) {
      inlineTagButtons[m].addEventListener("click", function (e) {
        e.preventDefault();
        applyFilter(this.getAttribute("data-filter-tag"));
      });
    }

    var params = new URLSearchParams(window.location.search);
    var initialTag = params.get("tag");
    if (initialTag) {
      applyFilter(initialTag);
    }
  }

  function initBibtex() {
    var toggles = document.querySelectorAll(".bibtex-toggle");
    for (var i = 0; i < toggles.length; i++) {
      toggles[i].addEventListener("click", function () {
        var wrap = this.closest(".pub-bibtex-wrap");
        if (!wrap) return;
        var pre = wrap.querySelector(".pub-bibtex");
        var copyBtn = wrap.querySelector(".bibtex-copy");
        if (!pre) return;

        var isHidden = pre.hidden;
        pre.hidden = !isHidden;
        if (copyBtn) copyBtn.hidden = !isHidden;
        this.setAttribute("aria-expanded", isHidden ? "true" : "false");
        this.textContent = isHidden ? UI.hideBibtex : UI.showBibtex;
      });
    }

    var copies = document.querySelectorAll(".bibtex-copy");
    for (var j = 0; j < copies.length; j++) {
      copies[j].addEventListener("click", function () {
        var wrap = this.closest(".pub-bibtex-wrap");
        if (!wrap) return;
        var code = wrap.querySelector(".pub-bibtex code");
        if (!code) return;
        var btn = this;
        var text = code.innerText || code.textContent || "";
        copyText(text).then(function () {
          btn.textContent = UI.copied;
          btn.setAttribute("data-copied", "true");
          window.setTimeout(function () {
            btn.textContent = UI.copyBibtex;
            btn.removeAttribute("data-copied");
          }, 1800);
        });
      });
    }
  }

  function initContactCopy() {
    var links = document.querySelectorAll(".contact-copy-link[data-copy-text]");
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener("click", function (e) {
        e.preventDefault();
        var el = this;
        var value = el.getAttribute("data-copy-text");
        if (!value) return;
        var labelEl = el.querySelector(".contact-copy-label") || el;
        var original = el.getAttribute("data-original-label");
        if (!original) {
          original = labelEl.textContent;
          el.setAttribute("data-original-label", original);
        }
        copyText(value).then(function () {
          labelEl.textContent = UI.copied + ": " + value;
          el.classList.add("is-copied");
          el.setAttribute("data-copied", "true");
          if (el._copyTimer) {
            window.clearTimeout(el._copyTimer);
          }
          el._copyTimer = window.setTimeout(function () {
            labelEl.textContent = original;
            el.classList.remove("is-copied");
            el.removeAttribute("data-copied");
          }, 1800);
        });
      });
    }
  }

  function wrapTables() {
    var tables = document.querySelectorAll(".page__content table");
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (t.parentElement && t.parentElement.classList.contains("table-scroll")) {
        continue;
      }
      var wrapper = document.createElement("div");
      wrapper.className = "table-scroll";
      t.parentNode.insertBefore(wrapper, t);
      wrapper.appendChild(t);
    }
  }

  ready(function () {
    initReadingProgress();
    initPostToc();
    initCodeToolbars();
    initBlogFilters();
    initBibtex();
    initContactCopy();
    wrapTables();
  });
})();
