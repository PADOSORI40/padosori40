{
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  // 기본 정보
  $("club").textContent = SITE.club;
  $("title").textContent = SITE.title;
  $("date").textContent = SITE.date;
  $("place").textContent = SITE.place;

  // 모시는 글
  LETTERS.forEach((l) => {
    const card = el("article", "letter");
    card.append(el("h3", null, l.from));
    l.body.forEach((p) => card.append(el("p", null, p)));
    $("letter-list").append(card);
  });

  // 공연 순서 (팜플렛의 트리 아이콘)
  const tree =
    '<svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true"><path fill="#f4eedf" d="M8 0l4 5H10l4 5h-2.5L16 15H9v3H7v-3H0l4.5-5H2l4-5H4z"/></svg>';
  const ROLE = { V: "보컬", cho: "코러스", Ag: "어쿠스틱", Eg: "일렉", Eg1: "일렉 1", Eg2: "일렉 2",
    K: "건반", K1: "건반 1", K2: "건반 2", B: "베이스", D: "드럼", Caj: "카혼" };
  PROGRAM.forEach((part) => {
    const box = el("div", "part");
    box.append(el("h3", null, part.part));
    const ol = el("ol");
    part.songs.forEach((s) => {
      const li = el("li");
      li.insertAdjacentHTML("beforeend", tree);
      li.append(el("span", "song", s.title));
      const dl = el("dl", "crew");
      s.crew.split(" / ").forEach((c) => {
        const m = c.match(/^(\w+)\.\s*(.+)$/);
        const row = el("div", m && m[1] === "V" ? "vo" : "");
        row.append(el("dt", null, m ? ROLE[m[1]] || m[1] : ""), el("dd", null, m ? m[2] : c));
        dl.append(row);
      });
      li.append(dl);
      ol.append(li);
    });
    box.append(ol);
    $("parts").append(box);
  });

  // 영상
  VIDEOS.forEach((v) => {
    const card = el("article", "video-card");
    const frame = el("div", "frame");
    if (v.id) {
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}`;
      iframe.title = v.title;
      iframe.loading = "lazy";
      iframe.allow = "accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen";
      iframe.allowFullscreen = true;
      frame.append(iframe);
    } else {
      frame.append(el("div", "placeholder", "영상 준비 중"));
    }
    const body = el("div", "body");
    body.append(el("h3", null, v.title), el("p", null, v.desc));
    card.append(frame, body);
    $("video-grid").append(card);
  });

  // 라이트박스 (사진, 팜플렛 공용)
  const lb = $("lightbox");
  const lbImg = lb.querySelector("img");
  const lbCap = lb.querySelector("figcaption");
  let list = [], idx = 0;
  const show = () => {
    const p = list[idx];
    lbImg.src = p.src; lbImg.alt = p.caption || ""; lbCap.textContent = p.caption || "";
  };
  const open = (items, i) => { list = items; idx = i; show(); lb.hidden = false; };
  const step = (d) => { idx = (idx + d + list.length) % list.length; show(); };
  lb.querySelector(".lb-close").onclick = () => (lb.hidden = true);
  lb.querySelector(".lb-prev").onclick = () => step(-1);
  lb.querySelector(".lb-next").onclick = () => step(1);
  lb.addEventListener("click", (e) => { if (e.target === lb) lb.hidden = true; });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") lb.hidden = true;
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  // 사진 + 필터
  const renderPhotos = (group) => {
    const grid = $("photo-grid");
    grid.innerHTML = "";
    const items = PHOTOS.filter((p) => !group || p.group === group);
    if (!items.length) {
      grid.append(el("p", "empty", "사진을 곧 올릴 예정입니다."));
      return;
    }
    items.forEach((p, i) => {
      const fig = el("figure");
      const img = document.createElement("img");
      img.src = p.src; img.alt = p.caption || ""; img.loading = "lazy";
      fig.append(img);
      if (p.caption) fig.append(el("figcaption", null, p.caption));
      fig.addEventListener("click", () => open(items, i));
      grid.append(fig);
    });
  };
  const groups = [...new Set(PHOTOS.map((p) => p.group).filter(Boolean))];
  if (groups.length > 1) {
    ["전체", ...groups].forEach((g, i) => {
      const b = el("button", i === 0 ? "active" : "", g);
      b.addEventListener("click", () => {
        document.querySelectorAll(".filters button").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        renderPhotos(i === 0 ? null : g);
      });
      $("filters").append(b);
    });
  }
  renderPhotos(null);

  // 파도소리 가족 (기수별 명단)
  const gens = Object.entries(ROSTER).map(([g, names]) => ({ g, names: names.split(", ") }));
  const total = gens.reduce((a, x) => a + x.names.length, 0);
  $("fam-count").textContent = `1기부터 ${gens.length}기까지, ${total}명의 파도소리 가족`;
  const rows = gens.map(({ g, names }) => {
    const li = el("li");
    li.append(el("span", "gen", g + "기"));
    const p = el("p", "names");
    names.forEach((n, i) => {
      if (i) p.append(", ");
      p.append(el("span", null, n));
    });
    li.append(p);
    $("roster").append(li);
    return li;
  });
  $("fam-search").addEventListener("input", (e) => {
    const q = e.target.value.replace(/\s/g, "");
    rows.forEach((li) => {
      let hit = false;
      li.querySelectorAll(".names span").forEach((sp) => {
        const m = q && sp.textContent.replace(/\s/g, "").includes(q);
        sp.classList.toggle("hit", !!m);
        if (m) hit = true;
      });
      li.hidden = !!q && !hit;
    });
  });

  // 눈 내리는 효과
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const c = $("snow"), ctx = c.getContext("2d");
    let w, h, flakes;
    const resize = () => {
      w = c.width = innerWidth; h = c.height = innerHeight;
      flakes = Array.from({ length: Math.min(120, Math.floor(w / 10)) }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() * 2 + 0.5, s: Math.random() * 0.5 + 0.25, d: Math.random() * Math.PI * 2,
      }));
    };
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.beginPath();
      for (const f of flakes) {
        f.y += f.s; f.d += 0.01; f.x += Math.sin(f.d) * 0.35;
        if (f.y > h) { f.y = -5; f.x = Math.random() * w; }
        ctx.moveTo(f.x, f.y); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      }
      ctx.fill();
      requestAnimationFrame(tick);
    };
    addEventListener("resize", resize);
    resize(); tick();
  }
}
