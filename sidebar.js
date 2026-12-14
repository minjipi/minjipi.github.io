// sidebar.js - 공통 사이드바 컴포넌트
// index.html: filterCat() 함수로 동작 / 그 외: BASE_URL 기반 링크로 동작

(function () {
  const CATEGORIES = [
    {
      label: "Data Platform",
      children: [
        { label: "Elasticsearch", cat: "Search/Elasticsearch" },
        { label: "Kafka / ZooKeeper", cat: "Search/Kafka" },
        { label: "Redis", cat: "Database/Redis" },
        { label: "Database", cat: "Database" },
      ],
    },
    {
      label: "Cloud &amp; Infrastructure",
      children: [
        { label: "Azure", cat: "Cloud/Azure" },
        { label: "AWS", cat: "Cloud/AWS" },
        { label: "Kubernetes", cat: "Cloud/Kubernetes" },
        { label: "Docker", cat: "Cloud/Docker" },
        { label: "OpenStack", cat: "Cloud/OpenStack" },
      ],
    },
    {
      label: "DevOps",
      children: [
        { label: "Ansible", cat: "DevOps/Ansible" },
        { label: "Jenkins", cat: "DevOps/Jenkins" },
      ],
    },
    {
      label: "Linux &amp; Systems",
      children: [
        { label: "Linux Administration", cat: "Linux/Administration" },
        { label: "System Troubleshooting", cat: "Linux/Troubleshooting" },
      ],
    },
    {
      label: "Backend",
      children: [
        { label: "Java", cat: "Backend/Java" },
        { label: "Spring Boot", cat: "Backend/Spring Boot" },
        { label: "Python / Django", cat: "Backend/Python" },
        { label: "Architecture", cat: "Backend/Architecture" },
        { label: "MSA", cat: "Backend/MSA" },
      ],
    },
    {
      label: "Network",
      children: [{ cat: "Network" }],
    },
    {
      label: "Frontend",
      children: [
        { label: "HTML / CSS / JS", cat: "Frontend/Web" },
        { label: "React", cat: "Frontend/React" },
      ],
    },
    {
      label: "DevTools &amp; Tips",
      children: [{ cat: "DevTools" }],
    },
    {
      label: "AI",
      children: [{ label: "AI 활용 &amp; 팁", cat: "AI" }],
    },
    {
      label: "Media",
      children: [{ cat: "Media" }],
    },
    {
      label: "Security",
      children: [{ cat: "Security" }],
    },
    {
      label: "IoT &amp; Hardware",
      children: [{ label: "Raspberry Pi", cat: "IoT/RaspberryPi" }],
    },
  ];

  function buildSidebar() {
    const isIndex = typeof filterCat === "function";
    const BASE = window.BASE_URL || "/";
    const pgUrl =
      window.getPageUrl ||
      function (p) {
        return BASE + p.replace(/^\//, "");
      };
    const chevronSVG = `<svg class="chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>`;

    const groups = CATEGORIES.map(({ label, children }) => {
      // children이 1개면 label 자체를 클릭 가능한 링크로 렌더링
      if (children.length === 1) {
        const { cat } = children[0];
        const onclick = isIndex ? `filterCat('${cat}'); return false;` : null;
        const href = isIndex
          ? "#"
          : `${pgUrl("/posts")}?cat=${encodeURIComponent(cat)}`;
        return `
        <div class="cat-group">
          <a href="${href}" class="cat-toggle cat-toggle-link" ${onclick ? `onclick="${onclick}"` : ""}>
            ${label}
          </a>
        </div>`;
      }

      const items = children
        .map(({ label: lbl, cat }) => {
          const link = isIndex
            ? `<a href="#" onclick="filterCat('${cat}'); return false;">${lbl}</a>`
            : `<a href="${pgUrl("/posts")}?cat=${encodeURIComponent(cat)}">${lbl}</a>`;
          return `<li>${link}</li>`;
        })
        .join("");

      return `
        <div class="cat-group">
          <button class="cat-toggle" data-group="${label}" onclick="toggleCat(this)">
            ${chevronSVG}
            ${label}
          </button>
          <ul class="cat-list open">${items}</ul>
        </div>`;
    }).join("");

    const allLink = isIndex
      ? `<a href="#" class="cat-all" onclick="filterCat(null); return false;">전체 글 보기</a>`
      : `<a href="${pgUrl("/posts")}" class="cat-all">전체 글 보기</a>`;

    return `
      <nav class="category-nav">
        <div class="sidebar-section-title">카테고리</div>
        <div class="cat-group cat-intro">
          <a href="${pgUrl("/")}" class="cat-intro-link">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <circle cx="12" cy="8" r="4"/>
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
            </svg>
            Intro
          </a>
        </div>
        ${groups}
        ${allLink}
      </nav>`;
  }

  function renderHashtags() {
    if (typeof POSTS === "undefined") return;
    const tagCount = {};
    POSTS.forEach((p) =>
      p.tags.forEach((t) => {
        tagCount[t] = (tagCount[t] || 0) + 1;
      }),
    );
    const sorted = Object.entries(tagCount).sort((a, b) => b[1] - a[1]);
    const container = document.getElementById("hashtagList");
    if (!container) return;

    const isIndex = typeof filterCat === "function";
    const _pg =
      window.getPageUrl ||
      function (p) {
        return (window.BASE_URL || "/") + p.replace(/^\//, "");
      };
    container.innerHTML = sorted
      .map(([tag, cnt]) =>
        isIndex
          ? `<span class="hashtag" onclick="filterTag('${tag}')">#${tag} <small style="opacity:.6">${cnt}</small></span>`
          : `<a href="${_pg("/posts")}?tag=${encodeURIComponent(tag)}" class="hashtag" style="text-decoration:none;">#${tag} <small style="opacity:.6">${cnt}</small></a>`,
      )
      .join("");
  }

  // 페이지를 옮겨도 카테고리가 그 자리에 있도록: 스크롤 위치와 접은 그룹을 탭 단위로 기억
  const STATE_KEY = "minj-sidebar";

  function saveState() {
    const sidebar = document.getElementById("sidebar");
    if (!sidebar) return;
    const closed = [...sidebar.querySelectorAll(".cat-toggle.collapsed")].map(
      (b) => b.dataset.group,
    );
    try {
      sessionStorage.setItem(
        STATE_KEY,
        JSON.stringify({ scroll: sidebar.scrollTop, closed }),
      );
    } catch (e) {}
  }

  function restoreState(sidebar) {
    let state = null;
    try {
      state = JSON.parse(sessionStorage.getItem(STATE_KEY));
    } catch (e) {}
    if (!state) return;
    (state.closed || []).forEach((name) => {
      sidebar.querySelectorAll(".cat-toggle[data-group]").forEach((btn) => {
        if (btn.dataset.group !== name) return;
        btn.classList.add("collapsed");
        btn.nextElementSibling.classList.add("closed");
      });
    });
    if (state.scroll) sidebar.scrollTop = state.scroll;
  }

  function toggleCat(btn) {
    btn.classList.toggle("collapsed");
    btn.nextElementSibling.classList.toggle("closed");
    saveState();
  }

  document.addEventListener("DOMContentLoaded", () => {
    const sidebar = document.getElementById("sidebar");
    if (!sidebar) return;
    sidebar.innerHTML = buildSidebar();
    restoreState(sidebar);
    sidebar.addEventListener("click", (e) => {
      if (e.target.closest("a")) saveState();
    });
  });
  window.addEventListener("pagehide", saveState);

  // toggleCat을 전역으로 노출 (HTML의 onclick에서 호출)
  window.toggleCat = toggleCat;
})();
