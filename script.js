// Always scroll to top on reload
history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

// Top Loading Progress Bar
const progressBar = document.getElementById("page-progress-bar");
if (progressBar) {
  progressBar.style.width = "40%";
  const completeProgress = () => {
    progressBar.style.width = "100%";
    setTimeout(() => {
      progressBar.style.opacity = "0";
      setTimeout(() => {
        progressBar.style.display = "none";
      }, 350);
    }, 200);
  };

  if (document.readyState === "complete") {
    completeProgress();
  } else {
    window.addEventListener("load", completeProgress);
    setTimeout(completeProgress, 800);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (progressBar && progressBar.style.display !== "none") {
    progressBar.style.width = "80%";
  }

  document.querySelectorAll('nav a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      if (progressBar) {
        progressBar.style.display = "block";
        progressBar.style.opacity = "1";
        progressBar.style.width = "0%";
        requestAnimationFrame(() => {
          progressBar.style.width = "100%";
          setTimeout(() => {
            progressBar.style.opacity = "0";
            setTimeout(() => {
              progressBar.style.display = "none";
            }, 350);
          }, 300);
        });
      }
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth'
        });
      }
    });
  });

  // Theme Toggle (Dark / Light Mode)
  const themeToggle = document.getElementById("theme-toggle");
  const iconMoon = document.getElementById("theme-icon-moon");
  const iconSun = document.getElementById("theme-icon-sun");

  function syncThemeIcons(isDark) {
    if (iconMoon && iconSun) {
      if (isDark) {
        iconMoon.classList.add("hidden");
        iconSun.classList.remove("hidden");
      } else {
        iconMoon.classList.remove("hidden");
        iconSun.classList.add("hidden");
      }
    }
  }

  // Initial sync
  syncThemeIcons(document.documentElement.classList.contains("dark"));

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      const isDark = document.documentElement.classList.toggle("dark");
      try {
        localStorage.setItem("theme", isDark ? "dark" : "light");
      } catch (e) { }
      const metaTheme = document.getElementById("meta-theme-color");
      if (metaTheme) {
        metaTheme.setAttribute("content", isDark ? "#0c0d10" : "#FAFAFA");
      }
      syncThemeIcons(isDark);
      this.blur();
    });
  }

  // Mobile Menu Toggle
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileLinks = document.querySelectorAll(".mobile-link");

  if (mobileMenuBtn && mobileMenu) {
    const card = document.getElementById("mobile-menu-card");
    const backdrop = document.getElementById("mobile-menu-backdrop");

    function openMobileMenu() {
      // Show overlay, then scale card in
      mobileMenu.style.display = "flex";
      // rAF so display applies before transition
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          card.style.transform = "scale(1)";
          card.style.opacity = "1";
        });
      });
    }

    function closeMobileMenu() {
      // Scale card out
      card.style.transform = "scale(0)";
      card.style.opacity = "0";
      // Hide after animation
      setTimeout(() => {
        mobileMenu.style.display = "none";
      }, 300);
    }

    // Initial card state
    card.style.transform = "scale(0)";
    card.style.opacity = "0";

    mobileMenuBtn.addEventListener("click", () => {
      const isHidden = mobileMenu.style.display === "none" || mobileMenu.style.display === "";
      if (isHidden) {
        openMobileMenu();
      } else {
        closeMobileMenu();
      }
    });

    const mobileMenuClose = document.getElementById("mobile-menu-close");
    if (mobileMenuClose) {
      mobileMenuClose.addEventListener("click", closeMobileMenu);
    }

    // Close on backdrop click
    if (backdrop) {
      backdrop.addEventListener("click", closeMobileMenu);
    }

    mobileLinks.forEach(link => {
      link.addEventListener("click", function (e) {
        e.preventDefault();
        closeMobileMenu();

        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          setTimeout(() => {
            target.scrollIntoView({ behavior: 'smooth' });
          }, 300);
        }
      });
    });
  }

  // Populate Design Gallery
  const gallery = document.getElementById("desain-gallery");
  const desainList = [
    "Waguri",
    "Dream Journey",
    "Tenka",
    "Miyabi",
    "Cartethiya",
    "Jane Doe",
    "YoRHa No.2 Type B",
  ];

  // Lightbox
  let currentIndex = 0;

  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.setAttribute("role", "dialog");
  lightbox.setAttribute("aria-modal", "true");
  lightbox.innerHTML = `
    <div class="lightbox-outer">
      <button class="lightbox-nav" id="lb-prev" aria-label="Previous image">&#8592;</button>
      <div class="lightbox-content">
        <div class="lightbox-topbar">
          <div class="lightbox-label">
            <span class="lb-prefix">IMG.PREVIEW_</span><span id="lb-name"></span>
          </div>
          <div class="lightbox-counter" id="lb-counter">1 / ${desainList.length}</div>
          <button class="lightbox-close" aria-label="Close preview">&times;</button>
        </div>
        <div class="lightbox-img-wrap">
          <img class="lightbox-img" id="lb-img" src="" alt="preview">
        </div>
        <div class="lightbox-bottombar">ESC / CLICK OUTSIDE TO CLOSE &nbsp;&bull;&nbsp; &#8592; &#8594; TO NAVIGATE</div>
        <div class="lightbox-swipe-hint">&#8592;&nbsp; SWIPE TO NAVIGATE &nbsp;&#8594;</div>
      </div>
      <button class="lightbox-nav" id="lb-next" aria-label="Next image">&#8594;</button>
    </div>
  `;
  document.body.appendChild(lightbox);

  const lbImg = document.getElementById("lb-img");
  const lbName = document.getElementById("lb-name");
  const lbCounter = document.getElementById("lb-counter");
  const lbPrev = document.getElementById("lb-prev");
  const lbNext = document.getElementById("lb-next");
  const lbClose = lightbox.querySelector(".lightbox-close");

  function updateNav() {
    lbCounter.textContent = `${currentIndex + 1} / ${desainList.length}`;
    lbName.textContent = desainList[currentIndex].toUpperCase();
    lbPrev.disabled = currentIndex === 0;
    lbNext.disabled = currentIndex === desainList.length - 1;
  }

  function showImage(index) {
    currentIndex = Math.max(0, Math.min(index, desainList.length - 1));
    lbImg.classList.add("loading");
    lbImg.src = `img/${desainList[currentIndex]}.webp`;
    lbImg.alt = desainList[currentIndex];
    updateNav();
  }

  lbImg.addEventListener("load", () => lbImg.classList.remove("loading"));
  lbImg.addEventListener("error", () => lbImg.classList.remove("loading"));

  function openLightbox(index) {
    showImage(index);
    lightbox.classList.add("active");
    document.body.style.overflow = "hidden";
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("active");
    document.body.style.overflow = "";
  }

  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", () => showImage(currentIndex - 1));
  lbNext.addEventListener("click", () => showImage(currentIndex + 1));

  // Backdrop click
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Keyboard navigation
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("active")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") { e.preventDefault(); showImage(currentIndex - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); showImage(currentIndex + 1); }
  });

  // Touch swipe for mobile
  let touchStartX = 0;
  let touchStartY = 0;
  lightbox.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });
  lightbox.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    const dy = e.changedTouches[0].screenY - touchStartY;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
      if (dx < 0) showImage(currentIndex + 1); // swipe left: next
      else showImage(currentIndex - 1); // swipe right: prev
    }
  }, { passive: true });

  if (gallery) {
    desainList.forEach((name, idx) => {
      const imgPath = `img/${name}.webp`;
      const item = document.createElement("div");
      item.className = "gallery-item gallery-reveal";
      item.innerHTML = `<img src="${imgPath}" alt="${name}" loading="lazy" decoding="async">`;
      item.addEventListener("click", () => openLightbox(idx));
      gallery.appendChild(item);
    });

    // Scroll-reveal & Replay on Re-entry with IntersectionObserver
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("gallery-visible");
            entry.target.classList.remove("anim-paused");
          } else {
            entry.target.classList.remove("gallery-visible");
            entry.target.classList.add("anim-paused");
          }
        });
      }, { threshold: 0.05, rootMargin: "0px 0px -20px 0px" });

      gallery.querySelectorAll(".gallery-reveal").forEach((el, idx) => {
        el.style.setProperty("--idx", idx);
        revealObserver.observe(el);
      });
    } else {
      gallery.querySelectorAll(".gallery-reveal").forEach(el => el.classList.add("gallery-visible"));
    }
  }

  // Projects Scroll Reveal & Replay on Re-entry
  const projectCards = document.querySelectorAll("#projects .project-reveal");
  if (projectCards.length > 0) {
    if ("IntersectionObserver" in window) {
      const projectObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("project-visible");
            entry.target.classList.remove("anim-paused");
          } else {
            entry.target.classList.remove("project-visible");
            entry.target.classList.add("anim-paused");
          }
        });
      }, { threshold: 0.05, rootMargin: "0px 0px -20px 0px" });

      projectCards.forEach((card, idx) => {
        card.style.setProperty("--card-idx", idx);
        projectObserver.observe(card);
      });
    } else {
      projectCards.forEach(c => c.classList.add("project-visible"));
    }
  }

  // CLI Terminal Easter Egg (open with ` or ~)
  let tInit = false;
  let tOverlay, tInput, tOutput, tClose;

  function initT() {
    if (tInit) return;
    const tHtml = `
      <div id="terminal-overlay" class="hidden">
        <div class="terminal-header">
          <span class="terminal-title">fabian@system:~</span>
          <button id="terminal-close" aria-label="Close terminal">X</button>
        </div>
        <div id="terminal-output">
          <p>FabianOS (c) 2027. All rights reserved.</p>
          <p>Type <span style="color:var(--accent-color);">help</span> for a list of available commands.</p>
        </div>
        <div class="terminal-input-line">
          <span class="terminal-prompt">guest@fabian:~$</span>
          <input type="text" id="terminal-input" autocomplete="off" spellcheck="false" autofocus>
        </div>
      </div>`;
    document.body.insertAdjacentHTML('beforeend', tHtml);
    tOverlay = document.getElementById("terminal-overlay");
    tInput = document.getElementById("terminal-input");
    tOutput = document.getElementById("terminal-output");
    tClose = document.getElementById("terminal-close");

    tClose.addEventListener("click", () => tOverlay.classList.add("hidden"));

    tInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        const cmd = this.value.trim().toLowerCase();
        this.value = "";
        if (cmd === "") return;

        const pLine = (t, c = "#fafafa") => {
          const p = document.createElement("p");
          p.style.color = c; p.textContent = t;
          tOutput.appendChild(p);
          tOutput.scrollTop = tOutput.scrollHeight;
        };

        pLine(`guest@fabian:~$ ${cmd}`, "var(--accent-color)");

        // Commands evaluation
        const cmds = {
          help: [
            "Commands:",
            "  about    - Brief bio",
            "  skills   - Tech stack",
            "  projects - Recent works",
            "  contact  - Email & GitHub",
            "  clear    - Clear screen (cls)",
            "  exit     - Close terminal (q)"
          ],
          about: [
            "Fabian Hendriyansah",
            "Computer Engineering student & Frontend Developer."
          ],
          skills: "HTML, CSS, JS, Tailwind, Python, PHP, Laravel, Docker, Git, Figma.",
          projects: [
            "Projects: Jamkot, Sticker, Pharma Medic, Digimon RA2, Last Signal, Daily.",
            "Scroll through the 'WEB PROJECTS' section for live links!"
          ],
          contact: [
            "Email: fabianhendriyansahbusiness@gmail.com",
            "GitHub: github.com/ryyv3nn"
          ],
          sudo: "Permission denied.",
          clear: () => { tOutput.innerHTML = ""; },
          exit: () => { tOverlay.classList.add("hidden"); }
        };

        // Aliases / Shortcuts
        cmds.h = cmds["?"] = cmds.help;
        cmds.whoami = cmds.bio = cmds.about;
        cmds.skill = cmds.skills;
        cmds.proj = cmds.projects;
        cmds.mail = cmds.contact;
        cmds.cls = cmds.clear;
        cmds.q = cmds.close = cmds.exit;

        if (cmds[cmd]) {
          const val = cmds[cmd];
          if (typeof val === "function") {
            val();
          } else if (Array.isArray(val)) {
            val.forEach(r => pLine(r));
          } else {
            pLine(val);
          }
        } else {
          pLine(`Command not found: ${cmd}. Type 'help' for commands.`);
        }
      }
    });
    tInit = true;
  }

  function togT() {
    if (!tInit) initT();
    if (tOverlay.classList.contains("hidden")) {
      tOverlay.classList.remove("hidden");
      setTimeout(() => tInput.focus(), 300);
    } else {
      tOverlay.classList.add("hidden");
      tInput.blur();
    }
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "`" || e.key === "~" || (e.ctrlKey && e.key === "`")) {
      e.preventDefault();
      togT();
    }
  });

  // GitHub Repo Dates Sync
  // Cache in localStorage (6h), fall back to stale cache, then data-fallback, else hide badge.
  const GH_CACHE_KEY = "ryven.gh.pushdates";
  const GH_CACHE_TTL = 6 * 60 * 60 * 1000;

  const githubDateSpans = document.querySelectorAll(".github-date");
  if (githubDateSpans.length > 0) {
    const readCache = () => {
      try {
        return JSON.parse(localStorage.getItem(GH_CACHE_KEY)) || {};
      } catch {
        return {};
      }
    };
    const writeCache = (cache) => {
      try {
        localStorage.setItem(GH_CACHE_KEY, JSON.stringify(cache));
      } catch {
        /* private mode / quota — cache is optional, not required */
      }
    };
    const formatDate = (value) => {
      const d = new Date(value);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd}`;
    };

    const resolveRepoDate = async (repo, cache) => {
      const hit = cache[repo];
      if (hit && Date.now() - hit.t < GH_CACHE_TTL) {
        return { text: `LAST PUSH: ${hit.d}`, stale: false };
      }

      try {
        const response = await fetch(`https://api.github.com/repos/${repo}`, {
          headers: { Accept: "application/vnd.github+json" },
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json();
        const d = formatDate(data.pushed_at || data.updated_at);
        cache[repo] = { d, t: Date.now() };
        return { text: `LAST PUSH: ${d}`, stale: false };
      } catch {
        // Offline or rate limited: use stale date
        if (hit) return { text: `LAST PUSH: ${hit.d}`, stale: true };
        return null;
      }
    };

    const cache = readCache();

    Promise.all(
      [...githubDateSpans].map(async (span) => {
        const repo = span.getAttribute("data-repo");
        if (!repo) return;

        const resolved = await resolveRepoDate(repo, cache);
        if (resolved) {
          span.textContent = resolved.text;
          if (resolved.stale) span.title = "Cached date — GitHub API unreachable";
          return;
        }

        const fallback = span.getAttribute("data-fallback");
        if (fallback) {
          span.textContent = `LAST PUSH: ${fallback}`;
          span.title = "Fallback date — GitHub API unreachable";
          return;
        }

        // No date: hide badge
        span.hidden = true;
      })
    ).then(() => writeCache(cache));
  }

  // Feedback Modal Logic
  const fbBtn = document.getElementById("open-feedback-btn");
  const fbModal = document.getElementById("feedback-modal");
  const fbClose = document.getElementById("feedback-modal-close");
  const fbBackdrop = document.getElementById("feedback-modal-backdrop");
  const fbForm = document.getElementById("feedback-form");

  if (fbBtn && fbModal) {
    const openFb = () => {
      fbModal.classList.remove("hidden");
      fbModal.classList.add("flex");
      document.body.style.overflow = "hidden";
      const nameInput = document.getElementById("fb-name");
      if (nameInput) setTimeout(() => nameInput.focus(), 150);
    };

    const closeFb = () => {
      fbModal.classList.add("hidden");
      fbModal.classList.remove("flex");
      document.body.style.overflow = "";
    };

    fbBtn.addEventListener("click", openFb);
    if (fbClose) fbClose.addEventListener("click", closeFb);
    if (fbBackdrop) fbBackdrop.addEventListener("click", closeFb);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !fbModal.classList.contains("hidden")) {
        closeFb();
      }
    });

    if (fbForm) {
      fbForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("fb-name")?.value.trim() || "";
        const email = document.getElementById("fb-email")?.value.trim() || "";
        const subject = document.getElementById("fb-subject")?.value.trim() || "Portfolio Feedback";
        const message = document.getElementById("fb-message")?.value.trim() || "";

        const bodyLines = [
          `Dari: ${name}${email ? ` (${email})` : ""}`,
          "",
          message
        ];
        const mailtoUrl = `mailto:fabianhendriyansahbusiness@gmail.com?subject=${encodeURIComponent(`[Feedback] ${subject}`)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
        window.location.href = mailtoUrl;
        closeFb();
      });
    }
  }
});