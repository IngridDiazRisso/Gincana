(() => {
  "use strict";
  const $ = (id) => document.getElementById(id),
    store = "gincanaNavidad2026_v1";
  /* ===== Utilidades para cartones por enlace ===== */
  const b64u = (bytes) => {
    let s = "";
    for (let i = 0; i < bytes.length; i += 0x8000)
      s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  const unb64u = (t) => {
    t = t.replace(/-/g, "+").replace(/_/g, "/");
    while (t.length % 4) t += "=";
    const s = atob(t),
      a = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
    return a;
  };
  async function pipe(bytes, stream) {
    const r = new Blob([bytes]).stream().pipeThrough(stream);
    return new Uint8Array(await new Response(r).arrayBuffer());
  }
  async function pack(obj) {
    const raw = new TextEncoder().encode(JSON.stringify(obj));
    if (typeof CompressionStream === "function") {
      try {
        return (
          "z" + b64u(await pipe(raw, new CompressionStream("deflate-raw")))
        );
      } catch (e) {}
    }
    return "u" + b64u(raw);
  }
  async function unpack(t) {
    const k = t[0];
    let raw = unb64u(t.slice(1));
    if (k === "z")
      raw = await pipe(raw, new DecompressionStream("deflate-raw"));
    return JSON.parse(new TextDecoder().decode(raw));
  }
  async function renderViewer(token) {
    $("app").classList.add("hidden");
    $("viewer").classList.remove("hidden");
    document.title = "Mi cartón de bingo";
    let data;
    try {
      data = await unpack(token);
      if (
        !data ||
        !Array.isArray(data.c) ||
        !Array.isArray(data.t) ||
        !Array.isArray(data.n)
      )
        throw new Error("bad");
    } catch (e) {
      $("vTitle").textContent =
        "⚠️ El enlace no es válido o está incompleto. Pide que te lo envíen de nuevo.";
      $("vPick").classList.add("hidden");
      return;
    }
    const cards = data.c.map((c, k) => ({
      num: data.n[k],
      songs: c.map((i) => ({
        title: String((data.t[i] || [""])[0]),
        artist: String((data.t[i] || ["", ""])[1] || ""),
      })),
    }));
    const sel = $("vSel");
    cards.forEach((c, k) => {
      const o = document.createElement("option");
      o.value = k;
      o.textContent = "Cartón " + c.num;
      sel.append(o);
    });
    if (cards.length === 1) $("vSelWrap").classList.add("hidden");
    const key = "bingoNavidad-" + data.i;
    let marks = {};
    try {
      marks = JSON.parse(localStorage.getItem(key) || "{}");
    } catch (e) {}
    const saveM = () => {
      try {
        localStorage.setItem(key, JSON.stringify(marks));
      } catch (e) {}
    };
    function draw() {
      const k = Number(sel.value) || 0,
        card = cards[k],
        num = card.num;
      $("vTitle").textContent = "🎟️ Cartón " + num;
      const g = $("vGrid");
      g.replaceChildren();
      card.songs.forEach((song, i) => {
        const on = (marks[num] || []).includes(i);
        const b = document.createElement("button");
        b.className = "tile" + (on ? " on" : "");
        b.setAttribute("aria-pressed", on ? "true" : "false");
        const t = document.createElement("strong");
        t.textContent = song.title;
        const a = document.createElement("small");
        a.textContent = song.artist;
        b.append(t, a);
        b.addEventListener("click", () => {
          const set = new Set(marks[num] || []);
          set.has(i) ? set.delete(i) : set.add(i);
          marks[num] = [...set];
          saveM();
          draw();
        });
        g.append(b);
      });
    }
    sel.addEventListener("change", draw);
    $("vClear").addEventListener("click", () => {
      const num = cards[Number(sel.value) || 0].num;
      if (confirm("¿Borrar las marcas de este cartón?")) {
        delete marks[num];
        saveM();
        draw();
      }
    });
    draw();
  }
  {
    const m = location.hash.match(/^#cartones=(.+)$/);
    if (m) {
      renderViewer(m[1]);
      return;
    }
  }
  /* ===== App principal ===== */
  let state = {
    mode: "individual",
    people: [],
    round: null,
    position: 0,
    revealed: true,
    lists: {},
    listChoice: "p1",
    customId: "",
    customUrl: "",
  };
  try {
    const saved = JSON.parse(localStorage.getItem(store) || "null");
    if (saved && Array.isArray(saved.people)) state = { ...state, ...saved };
  } catch (e) {}
  if (!state.lists || typeof state.lists !== "object") state.lists = {};
  if (
    state.playlist &&
    state.playlist.listId &&
    Array.isArray(state.playlist.songs) &&
    !state.lists[state.playlist.listId]
  )
    state.lists[state.playlist.listId] = state.playlist.songs;
  delete state.playlist;
  delete state.source;
  if (state.round && !Array.isArray(state.round.songs)) {
    state.round = null;
    state.position = 0;
  }
  const save = () => {
    try {
      localStorage.setItem(store, JSON.stringify(state));
    } catch (e) {}
  };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let musicInit = false;
  function view(id) {
    document
      .querySelectorAll(".panel")
      .forEach((p) => p.classList.toggle("active", p.id === id));
    document
      .querySelectorAll("#nav button")
      .forEach((b) => b.classList.toggle("active", b.dataset.page === id));
    if (id === "scores") renderScores();
    if (id === "music" && !musicInit) {
      musicInit = true;
      refreshList();
    }
    window.scrollTo(0, 0);
  }
  document
    .querySelectorAll("[data-page]")
    .forEach((b) => b.addEventListener("click", () => view(b.dataset.page)));
  document
    .querySelectorAll("[data-go]")
    .forEach((b) => b.addEventListener("click", () => view(b.dataset.go)));
  $("mode").value = state.mode;
  $("names").value = state.people.map((p) => p.name).join("\n");
  $("savePlayers").addEventListener("click", () => {
    let names = $("names")
      .value.split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (names.length < 1 || names.length > 10) {
      $("playersMsg").textContent = "Introduce entre 1 y 10 nombres.";
      return;
    }
    if (
      new Set(names.map((s) => s.toLocaleLowerCase("es"))).size !== names.length
    ) {
      $("playersMsg").textContent = "No repitas nombres.";
      return;
    }
    let old = new Map(state.people.map((p) => [p.name, p.points]));
    state.people = names.map((name) => ({
      name,
      points: old.get(name) || 0,
    }));
    state.mode = $("mode").value;
    save();
    $("playersMsg").textContent = "✅ Guardado correctamente.";
    renderScores();
  });
  function renderScores() {
    const box = $("scoreList");
    box.replaceChildren();
    if (!state.people.length) {
      box.textContent = "Primero introduce los participantes en su sección.";
      return;
    }
    state.people
      .map((p, i) => ({ ...p, i }))
      .sort((a, b) => b.points - a.points)
      .forEach((p, rank) => {
        const div = document.createElement("div");
        div.className = "scoreitem";
        const name = document.createElement("div");
        const strong = document.createElement("strong");
        strong.textContent = (rank === 0 ? "🏅 " : "") + p.name;
        name.append(strong);
        const points = document.createElement("span");
        points.className = "points";
        points.textContent = p.points + " pt";
        const minus = document.createElement("button");
        minus.textContent = "−1";
        minus.setAttribute("aria-label", "Restar punto a " + p.name);
        const plus = document.createElement("button");
        plus.textContent = "+1";
        plus.setAttribute("aria-label", "Sumar punto a " + p.name);
        const bonus = document.createElement("button");
        bonus.textContent = "+3";
        bonus.setAttribute("aria-label", "Sumar tres puntos a " + p.name);
        for (const [b, n] of [
          [minus, -1],
          [plus, 1],
          [bonus, 3],
        ])
          b.addEventListener("click", () => {
            state.people[p.i].points += n;
            save();
            renderScores();
          });
        const buttons = document.createElement("div");
        buttons.className = "row";
        buttons.append(points, minus, plus, bonus);
        div.append(name, buttons);
        box.append(div);
      });
  }
  renderScores();
  $("resetScores").addEventListener("click", () => {
    if (!confirm("¿Poner todas las puntuaciones a cero?")) return;
    state.people.forEach((p) => (p.points = 0));
    save();
    renderScores();
  });
  $("exportScores").addEventListener("click", async () => {
    const txt = state.people
      .map((p) => p.name + ": " + p.points + " puntos")
      .join("\n");
    try {
      await navigator.clipboard.writeText(txt);
      $("scoreMsg").textContent = "Resultados copiados.";
    } catch (e) {
      $("scoreMsg").textContent =
        "Tu navegador no permite copiar automáticamente. Haz una captura del marcador.";
    }
  });
  const body = [
    "Cabeza",
    "Hombros",
    "Rodillas",
    "Orejas",
    "Cintura",
    "Nariz",
    "Tobillos",
    "Codos",
    "Mejillas",
    "Pies",
  ];
  let streak = 0;
  $("cupCall").addEventListener("click", () => {
    streak++;
    $("cupWord").textContent =
      (streak >= 3 && Math.random() < 0.33) || streak >= 10
        ? "¡VASO! 🥤"
        : pick(body);
    if ($("cupWord").textContent.includes("VASO")) streak = 0;
  });
  $("cupReset").addEventListener("click", () => {
    streak = 0;
    $("cupWord").textContent = "¿Listos?";
  });
  const topics = [
    "Cosas que dan miedo",
    "Comidas y bebidas",
    "Animales",
    "Regalos",
    "Profesiones",
    "Países o ciudades",
    "Objetos de cocina",
    "Cosas para llevar de viaje",
    "Personajes de ficción",
    "Cosas de una fiesta",
    "Cosas de invierno",
    "Ropa y accesorios",
    "Cosas del supermercado",
    "Cosas de casa",
    "Deportes",
    "Objetos del coche",
    "Cosas del trabajo",
    "Cosas que se comen",
  ];
  const letters = "ABCDEFGHIJLMNOPRSTUV".split("");
  let timer = null,
    remaining = 8,
    wordTopic = "";
  function stopClock() {
    if (timer !== null) clearInterval(timer);
    timer = null;
    $("runClock").textContent = "▶ Iniciar turno";
  }
  function resetClock() {
    stopClock();
    remaining = Number($("wordSeconds").value) || 8;
    $("clock").textContent = "0:" + String(remaining).padStart(2, "0");
    $("timeMsg").textContent = "";
  }
  $("newWords").addEventListener("click", () => {
    wordTopic = pick(topics);
    $("topic").textContent = wordTopic;
    $("letter").textContent = pick(letters);
    resetClock();
  });
  $("anotherLetter").addEventListener("click", () => {
    $("letter").textContent = pick(
      letters.filter((l) => l !== $("letter").textContent),
    );
    resetClock();
  });
  $("wordSeconds").addEventListener("change", resetClock);
  $("resetClock").addEventListener("click", resetClock);
  $("runClock").addEventListener("click", () => {
    if (timer !== null) {
      stopClock();
      return;
    }
    if (!wordTopic) {
      $("newWords").click();
    }
    if (remaining <= 0) resetClock();
    $("timeMsg").textContent = "";
    let end = Date.now() + remaining * 1000;
    $("runClock").textContent = "⏸ Pausar";
    timer = setInterval(() => {
      remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      $("clock").textContent = "0:" + String(remaining).padStart(2, "0");
      if (!remaining) {
        stopClock();
        $("timeMsg").textContent = "⏰ ¡Tiempo! -1 punto.";
      }
    }, 100);
  });
  resetClock();
  const questions = [
    "¿Quién se perdería incluso usando GPS?",
    "¿Quién tarda más en prepararse?",
    "¿Quién canta más fuerte sin saber la letra?",
    "¿Quién se comería el último trozo de turrón?",
    "¿Quién se dormiría viendo una película?",
    "¿Quién sería el peor ayudante de Papá Noel?",
    "¿Quién cuenta más historias largas?",
    "¿Quién se reiría en el peor momento?",
  ];
  $("roll").addEventListener(
    "click",
    () => ($("dice").textContent = String(1 + Math.floor(Math.random() * 6))),
  );
  $("question").addEventListener(
    "click",
    () => ($("questionText").textContent = pick(questions)),
  );
  /* ===== BINGO MUSICAL ===== */
  /* Listas predefinidas: cambia aquí los nombres o los identificadores (lo que va tras «list=» en el enlace). */
  const PRESETS = [
    { key: "p1", name: "Lista 1", id: "PLFShQuA1ysJA" },
    { key: "p2", name: "Lista 2", id: "PLPP1QoTSqyuw" },
  ];
  let yt = null,
    ytReady = false,
    ytApiPromise = null,
    clipTimer = null,
    pendingClip = null,
    loadingList = false,
    listBusy = false,
    revealTimer = null;
  function loadYtApi() {
    if (ytApiPromise) return ytApiPromise;
    ytApiPromise = new Promise((res, rej) => {
      if (window.YT && window.YT.Player) {
        res();
        return;
      }
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prev === "function") prev();
        res();
      };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.onerror = () => {
        ytApiPromise = null;
        rej(new Error("api"));
      };
      document.head.append(s);
    });
    return ytApiPromise;
  }
  function createPlayer(extra) {
    return loadYtApi().then(
      () =>
        new Promise((res) => {
          if (yt) {
            try {
              yt.destroy();
            } catch (e) {}
          }
          yt = null;
          ytReady = false;
          $("ytHost").innerHTML = '<div id="ytPlayer"></div>';
          const vars = Object.assign(
            {
              playsinline: 1,
              rel: 0,
              controls: 0,
              disablekb: 1,
              modestbranding: 1,
              fs: 0,
            },
            extra || {},
          );
          if (/^https?:$/.test(location.protocol))
            vars.origin = location.origin;
          yt = new YT.Player("ytPlayer", {
            width: "200",
            height: "200",
            playerVars: vars,
            events: {
              onReady: () => {
                ytReady = true;
                res(yt);
              },
              onStateChange: onYtState,
              onError: onYtError,
            },
          });
        }),
    );
  }
  function ensurePlayer() {
    return yt && ytReady ? Promise.resolve(yt) : createPlayer({});
  }
  function onYtState(e) {
    const p = yt;
    if (e.data === 1 && pendingClip && !pendingClip.seeked && p) {
      pendingClip.seeked = true;
      let d = 0;
      try {
        d = p.getDuration();
      } catch (_) {}
      const len = pendingClip.len;
      let start = 0;
      if (d > len + 20) {
        if (pendingClip.mode === "random")
          start = d * (0.2 + Math.random() * 0.4);
        else if (pendingClip.mode === "chorus") start = d * 0.35;
        start = Math.min(start, d - len - 5);
      }
      if (start > 1) p.seekTo(start, true);
      p.unMute();
      p.setVolume(100);
      clearTimeout(clipTimer);
      clipTimer = setTimeout(stopClip, len * 1000);
      $("audioMsg").textContent = "▶ Sonando un fragmento de " + len + " s…";
    }
  }
  function onYtError(e) {
    if (loadingList) return;
    pendingClip = null;
    const c = e && e.data;
    let m = "YouTube no ha podido reproducir esta canción (código " + c + ").";
    if (c === 101 || c === 150)
      m =
        "YouTube no permite reproducir este vídeo fuera de su web. Pulsa «Siguiente canción» para pasar a otra.";
    else if (c === 153)
      m =
        "YouTube rechaza el reproductor: abre esta página desde una dirección web (https:// o localhost), no desde un archivo local.";
    else if (c === 100) m = "Este vídeo ya no está disponible.";
    $("audioMsg").textContent = "⚠️ " + m;
  }
  function stopClip() {
    clearTimeout(clipTimer);
    clipTimer = null;
    pendingClip = null;
    if (yt && ytReady) {
      try {
        yt.pauseVideo();
      } catch (e) {}
    }
  }
  function parseText(t) {
    t = String(t || "").trim();
    const k = t.indexOf(" - ");
    return k > 0
      ? { artist: t.slice(0, k).trim(), title: t.slice(k + 3).trim() }
      : { artist: "", title: t };
  }
  function cleanMeta(m) {
    let t = (m.title || "")
      .replace(/[–—]/g, "-")
      .replace(/\s*[\(\[][^\)\]]*[\)\]]/g, (c) =>
        /official|oficial|video|vídeo|lyric|letra|audio|hd|4k|remaster|clip|live|en vivo|visualizer|\bmv\b/i.test(
          c,
        )
          ? ""
          : c,
      )
      .replace(/\s*[-|]\s*(official|oficial)\b.*$/i, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!/ - /.test(t)) {
      const a = (m.author || "")
        .replace(/\s*-\s*Topic$/i, "")
        .replace(/vevo$/i, "")
        .replace(/\s*official\s*$/i, "")
        .trim();
      if (a) t = a + " - " + t;
    }
    return t;
  }
  async function fetchMeta(vid) {
    try {
      const r = await fetch(
        "https://www.youtube.com/oembed?format=json&url=" +
          encodeURIComponent("https://www.youtube.com/watch?v=" + vid),
      );
      if (r.status === 401 || r.status === 403) return { blocked: true };
      if (!r.ok) return null;
      const j = await r.json();
      return { title: j.title || "", author: j.author_name || "" };
    } catch (e) {
      return null;
    }
  }
  function parseListId(v) {
    v = String(v || "").trim();
    let m = v.match(/[?&]list=([A-Za-z0-9_-]+)/);
    let id = m ? m[1] : /^[A-Za-z0-9_-]{12,}$/.test(v) ? v : "";
    return /^RD/.test(id) ? "" : id;
  }
  async function fetchPlaylistIds(listId) {
    loadingList = true;
    try {
      const p = await createPlayer({
        listType: "playlist",
        list: listId,
      });
      for (let i = 0; i < 24; i++) {
        let ids = null;
        try {
          ids = p.getPlaylist();
        } catch (e) {}
        if (ids && ids.length) {
          try {
            p.stopVideo();
          } catch (e) {}
          return [...new Set(ids)];
        }
        await sleep(500);
      }
      return [];
    } finally {
      loadingList = false;
    }
  }
  /* --- selección y lectura de la lista --- */
  const sel = $("listChoice");
  PRESETS.forEach((p) => {
    const o = document.createElement("option");
    o.value = p.key;
    o.textContent = "🎵 " + p.name;
    sel.append(o);
  });
  {
    const o = document.createElement("option");
    o.value = "custom";
    o.textContent = "➕ Otra lista (pegar enlace)";
    sel.append(o);
  }
  sel.value = state.listChoice || "p1";
  if (!sel.value) sel.value = "p1";
  $("plUrl").value = state.customUrl || "";
  function currentListId() {
    const c = sel.value;
    if (c === "custom") return state.customId || "";
    const p = PRESETS.find((x) => x.key === c);
    return p ? p.id : "";
  }
  const listSongs = () => state.lists[currentListId()] || null;
  const usable = (s) => s.use && !s.blocked && String(s.text || "").trim();
  function countMsg() {
    const l = listSongs();
    const n = l ? l.filter(usable).length : 0;
    $("plCount").textContent =
      n +
      " canciones disponibles para el bingo" +
      (n < 16 ? " (necesitas al menos 16)" : "");
  }
  function renderRows() {
    const box = $("plRows");
    box.replaceChildren();
    const songs = listSongs();
    if (!songs || !songs.length) {
      $("plReview").classList.add("hidden");
      return;
    }
    $("plReview").classList.remove("hidden");
    songs.forEach((s, i) => {
      const row = document.createElement("div");
      row.className = "row song";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = !!(s.use && !s.blocked);
      cb.disabled = !!s.blocked;
      cb.setAttribute("aria-label", "Incluir canción " + (i + 1));
      cb.addEventListener("change", () => {
        s.use = cb.checked;
        save();
        countMsg();
      });
      const inp = document.createElement("input");
      inp.className = "grow";
      inp.value = s.text || "";
      inp.disabled = !!s.blocked;
      inp.placeholder = "Artista - Título";
      inp.setAttribute("aria-label", "Título de la canción " + (i + 1));
      inp.addEventListener("input", () => {
        s.text = inp.value;
        save();
        countMsg();
      });
      row.append(cb, inp);
      if (s.blocked) {
        const n = document.createElement("span");
        n.className = "pill";
        n.textContent = "No incrustable";
        row.append(n);
      }
      box.append(row);
    });
    countMsg();
  }
  async function loadList(id, force) {
    if (listBusy) return;
    if (state.lists[id] && !force) {
      renderRows();
      return;
    }
    listBusy = true;
    stopClip();
    const msg = $("plMsg");
    const ctl = ["loadPlaylist", "reloadList", "makeBingo", "listChoice"].map(
      $,
    );
    ctl.forEach((b) => (b.disabled = true));
    msg.textContent = "⏳ Leyendo la lista…";
    try {
      const ids = await fetchPlaylistIds(id);
      if (!ids.length) {
        msg.textContent =
          "⚠️ No se pudo leer la lista. Comprueba que el enlace está completo, que la lista es pública o «no listada», que hay conexión y que abres esta página desde una dirección web (https:// o localhost), no desde un archivo local.";
        return;
      }
      msg.textContent = "⏳ Leyendo títulos de " + ids.length + " vídeos…";
      const songs = new Array(ids.length);
      let next = 0;
      await Promise.all(
        Array.from({ length: 6 }, async () => {
          while (next < ids.length) {
            const i = next++;
            const m = await fetchMeta(ids[i]);
            songs[i] =
              m && m.blocked
                ? { vid: ids[i], text: "", use: false, blocked: true }
                : {
                    vid: ids[i],
                    text: m ? cleanMeta(m) : "",
                    use: true,
                    blocked: false,
                  };
          }
        }),
      );
      state.lists[id] = songs;
      save();
      if (currentListId() === id) renderRows();
      const blocked = songs.filter((s) => s.blocked).length,
        empty = songs.filter((s) => !s.blocked && !s.text).length;
      msg.textContent =
        "✅ " +
        ids.length +
        " vídeos leídos." +
        (blocked
          ? " " + blocked + " no permiten incrustarse y se han desactivado."
          : "") +
        (empty ? " Rellena " + empty + " título(s) vacío(s)." : "");
    } catch (e) {
      msg.textContent = "⚠️ No se pudo conectar con YouTube.";
    } finally {
      listBusy = false;
      ctl.forEach((b) => (b.disabled = false));
    }
  }
  function refreshList() {
    const id = currentListId();
    $("customBox").classList.toggle("hidden", sel.value !== "custom");
    $("plMsg").textContent = "";
    renderRows();
    if (!id) {
      $("plMsg").textContent =
        "Pega el enlace de la lista y pulsa «Cargar lista».";
      return;
    }
    if (state.lists[id]) {
      $("plMsg").textContent =
        "✅ Lista cargada (" + state.lists[id].length + " vídeos).";
    } else if (sel.value !== "custom") {
      loadList(id);
    }
  }
  sel.addEventListener("change", () => {
    stopClip();
    state.listChoice = sel.value;
    save();
    refreshList();
  });
  $("loadPlaylist").addEventListener("click", () => {
    const id = parseListId($("plUrl").value);
    if (!id) {
      $("plMsg").textContent =
        "Pega el enlace de una lista de YouTube (debe contener «list=…»). Las listas Mix no sirven.";
      return;
    }
    state.customId = id;
    state.customUrl = $("plUrl").value;
    save();
    loadList(id, true);
  });
  $("reloadList").addEventListener("click", () => {
    const id = currentListId();
    if (!id) {
      $("plMsg").textContent = "Primero elige o pega una lista.";
      return;
    }
    if (
      state.lists[id] &&
      !confirm(
        "Se volverá a leer la lista y se perderán los cambios que hayas hecho en los títulos. ¿Continuar?",
      )
    )
      return;
    loadList(id, true);
  });
  /* --- partida --- */
  function currentTrack() {
    if (!state.round || !state.position) return null;
    return state.round.songs[state.round.order[state.position - 1]];
  }
  function drawCards() {
    const el = $("cards");
    el.replaceChildren();
    if (!state.round) return;
    const counter = Math.min(20, state.round.cards.length);
    for (let i = 0; i < counter; i++) {
      const box = document.createElement("article");
      box.className = "onecard";
      const heading = document.createElement("div");
      heading.className = "cardhead";
      heading.textContent = "🎄 BINGO MUSICAL · Cartón " + (i + 1);
      const grid = document.createElement("div");
      grid.className = "bingo";
      for (const idx of state.round.cards[i]) {
        const s = state.round.songs[idx];
        const c = document.createElement("div");
        c.className = "cell";
        const div = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = s.title;
        const artist = document.createElement("div");
        artist.textContent = s.artist;
        artist.className = "small";
        div.append(title, artist);
        c.append(div);
        grid.append(c);
      }
      box.append(heading, grid);
      el.append(box);
    }
  }
  function drawDj() {
    if (!state.round) {
      $("songPosition").textContent = "";
      $("currentSong").textContent = "Genera una partida para empezar.";
      $("historySongs").textContent = "";
      $("revealBtn").disabled = true;
      return;
    }
    const r = state.round,
      n = r.order.length;
    $("songPosition").textContent = state.position + " / " + n;
    const cur = currentTrack();
    const hidden = state.revealed === false;
    $("currentSong").textContent = !cur
      ? "Pulsa «Siguiente canción» para empezar."
      : hidden
        ? "🎶 ¿Qué canción es? · Canción " + state.position + " de " + n
        : "🎵 " + cur.title + (cur.artist ? " · " + cur.artist : "");
    $("revealBtn").disabled = !cur || !hidden;
    const h = $("historySongs");
    h.replaceChildren();
    const shown = hidden ? state.position - 1 : state.position;
    r.order.slice(0, Math.max(0, shown)).forEach((idx, i) => {
      const s = r.songs[idx],
        d = document.createElement("div");
      d.className = "song";
      d.textContent =
        i + 1 + ". " + s.title + (s.artist ? " · " + s.artist : "");
      h.append(d);
    });
  }
  function newBingo() {
    stopClip();
    stopReveal();
    let count = Number($("cardCount").value);
    if (
      !Number.isFinite(count) ||
      count < 1 ||
      count > 20 ||
      !Number.isInteger(count)
    ) {
      $("bingoMsg").textContent = "Indica entre 1 y 20 cartones.";
      return;
    }
    const id = currentListId();
    const pool = (state.lists[id] || [])
      .filter(usable)
      .map((s) => ({ vid: s.vid, ...parseText(s.text) }));
    if (pool.length < 16) {
      $("bingoMsg").textContent =
        "⚠️ Necesitas al menos 16 canciones disponibles en la lista (ahora hay " +
        pool.length +
        ").";
      return;
    }
    const chosen = shuffle(pool).slice(0, 40);
    const idx = chosen.map((_, i) => i);
    const cards = Array.from({ length: count }, () =>
      shuffle(idx).slice(0, 16),
    );
    state.round = {
      id: Date.now(),
      listId: id,
      songs: chosen,
      order: shuffle(idx),
      cards,
    };
    state.position = 0;
    state.revealed = true;
    save();
    drawCards();
    drawDj();
    renderLinks();
    $("audioMsg").textContent = "Partida lista. Pulsa «Siguiente canción».";
    $("bingoMsg").textContent =
      "✅ " +
      count +
      " cartones distintos listos (" +
      chosen.length +
      " canciones en juego). ¡No cambies de partida después!" +
      (chosen.length < 25
        ? " Con tan pocas canciones, los cartones se parecerán mucho."
        : "");
  }
  $("makeBingo").addEventListener("click", () => {
    if (
      state.round &&
      !confirm(
        "Se sustituirán los cartones actuales y los enlaces ya enviados dejarán de coincidir. ¿Crear nueva partida?",
      )
    )
      return;
    newBingo();
  });
  $("cardCount").addEventListener("change", () => {
    $("cardCount").value = String(
      Math.min(20, Math.max(1, Math.floor(Number($("cardCount").value) || 1))),
    );
  });
  $("printBingo").addEventListener("click", () => {
    if (!state.round) {
      $("bingoMsg").textContent = "Primero genera una partida.";
      return;
    }
    window.print();
  });
  /* --- cuenta atrás y revelado --- */
  function stopReveal() {
    clearInterval(revealTimer);
    revealTimer = null;
    $("countdown").textContent = "";
  }
  function revealNow() {
    stopReveal();
    if (!state.round || !state.position || state.revealed !== false) return;
    state.revealed = true;
    save();
    drawDj();
  }
  function startReveal() {
    stopReveal();
    const secs = Number($("revealAfter").value);
    if (!secs) return;
    const end = Date.now() + secs * 1000;
    const tick = () => {
      const rem = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      $("countdown").textContent =
        "⏱ " + Math.floor(rem / 60) + ":" + String(rem % 60).padStart(2, "0");
      if (rem <= 0) revealNow();
    };
    tick();
    revealTimer = setInterval(tick, 250);
  }
  async function playClip(forced) {
    const s = currentTrack();
    if (!s) {
      $("audioMsg").textContent = "Primero pulsa «Siguiente canción».";
      return;
    }
    if (!s.vid) {
      $("audioMsg").textContent = "Esta canción no tiene vídeo asociado.";
      return;
    }
    stopClip();
    const len = Number($("clipSeconds").value) || 15;
    const mode = forced || $("clipMode").value;
    $("audioMsg").textContent = "⏳ Cargando…";
    try {
      const p = await ensurePlayer();
      pendingClip = { len, mode, seeked: false };
      p.mute();
      p.loadVideoById(s.vid);
      setTimeout(() => {
        if (pendingClip && !pendingClip.seeked)
          $("audioMsg").textContent =
            "Si no suena nada, pulsa «Repetir fragmento» (el navegador puede bloquear el primer arranque).";
      }, 4000);
    } catch (e) {
      $("audioMsg").textContent =
        "⚠️ No se pudo cargar el reproductor de YouTube (¿sin conexión?).";
    }
  }
  $("nextPlay").addEventListener("click", () => {
    stopClip();
    if (!state.round) {
      $("bingoMsg").textContent = "Primero genera una partida.";
      return;
    }
    if (state.position >= state.round.order.length) {
      stopReveal();
      $("audioMsg").textContent = "¡Se han reproducido todas las canciones!";
      return;
    }
    state.position++;
    state.revealed = false;
    save();
    drawDj();
    startReveal();
    playClip();
  });
  $("revealBtn").addEventListener("click", revealNow);
  $("playClip").addEventListener("click", () => playClip());
  $("randomClip").addEventListener("click", () => playClip("random"));
  $("stopClip").addEventListener("click", stopClip);
  $("toggleCover").addEventListener("click", () => {
    const off = $("ytCover").classList.toggle("off");
    $("toggleCover").textContent = off ? "🙈 Tapar vídeo" : "👁 Mostrar vídeo";
  });
  /* --- cartones por enlace --- */
  async function copyText(t, msg) {
    try {
      await navigator.clipboard.writeText(t);
      $("linksMsg").textContent = msg;
    } catch (e) {
      window.prompt("Copia este enlace:", t);
    }
  }
  let linksToken = 0;
  async function renderLinks() {
    const rows = $("linkRows"),
      box = $("linksBox");
    rows.replaceChildren();
    if (!state.round) {
      box.classList.add("hidden");
      return;
    }
    box.classList.remove("hidden");
    const token = ++linksToken,
      r = state.round,
      base = location.origin + location.pathname;
    $("linksWarn").textContent =
      location.protocol === "file:"
        ? "⚠️ Estás abriendo la página desde un archivo local: estos enlaces solo funcionarán en este dispositivo. Aloja la página en una dirección web para poder compartirlos."
        : "";
    $("linksMsg").textContent = "⏳ Preparando enlaces…";
    try {
      const all =
        base +
        "#cartones=" +
        (await pack({
          i: r.id,
          t: r.songs.map((s) => [s.title, s.artist]),
          c: r.cards,
          n: r.cards.map((_, k) => k + 1),
        }));
      const singles = [];
      for (let k = 0; k < r.cards.length; k++) {
        const songs = r.cards[k].map((i) => r.songs[i]);
        singles.push(
          base +
            "#cartones=" +
            (await pack({
              i: r.id,
              t: songs.map((s) => [s.title, s.artist]),
              c: [songs.map((_, j) => j)],
              n: [k + 1],
            })),
        );
      }
      if (token !== linksToken) return;
      $("copyAll").onclick = () =>
        copyText(all, "✅ Enlace con todos los cartones copiado.");
      singles.forEach((link, k) => {
        const row = document.createElement("div");
        row.className = "row song";
        const name = document.createElement("strong");
        name.textContent = "Cartón " + (k + 1);
        name.style.minWidth = "80px";
        const copy = document.createElement("button");
        copy.textContent = "🔗 Copiar enlace";
        copy.addEventListener("click", () =>
          copyText(link, "✅ Enlace del cartón " + (k + 1) + " copiado."),
        );
        row.append(name, copy);
        if (navigator.share) {
          const sh = document.createElement("button");
          sh.textContent = "📤 Compartir";
          sh.addEventListener("click", () => {
            navigator
              .share({
                title: "Bingo musical · Cartón " + (k + 1),
                text: "Tu cartón del bingo musical:",
                url: link,
              })
              .catch(() => {});
          });
          row.append(sh);
        }
        const open = document.createElement("a");
        open.className = "btn";
        open.href = link;
        open.target = "_blank";
        open.rel = "noopener";
        open.textContent = "Abrir";
        row.append(open);
        rows.append(row);
      });
      $("linksMsg").textContent =
        "Cada enlace lleva el cartón dentro: no hace falta descargar nada. Las marcas se guardan en el dispositivo de cada persona.";
    } catch (e) {
      $("linksMsg").textContent =
        "⚠️ No se pudieron preparar los enlaces. Puedes usar el archivo descargable.";
    }
  }
  function downloadDigital() {
    if (!state.round) {
      $("bingoMsg").textContent = "Primero genera una partida.";
      return;
    }
    const cards = state.round.cards.map((card) =>
      card.map((i) => ({
        title: state.round.songs[i].title,
        artist: state.round.songs[i].artist,
      })),
    );
    const safeJson = JSON.stringify(cards).replace(/</g, "\\u003c");
    const content = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cartones navideños digitales</title><style>:root{font-family:system-ui,Arial;color:#234334;background:#fff8ee}body{margin:auto;padding:20px;max-width:760px}h1{color:#ad2c40}button,select{font:inherit;padding:11px;border-radius:9px;border:1px solid #a9c2aa;background:white}button{cursor:pointer;background:#236b43;color:white;border:0}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:16px}.tile{padding:8px 5px;min-height:88px;font-size:clamp(.7rem,2.4vw,1rem);text-align:center;background:#fff;border:2px solid #bbd2c0;color:#203b2c;overflow-wrap:anywhere}.tile.on{background:#aee0b5;border-color:#247f4c;text-decoration:line-through}.tile small{display:block;margin-top:4px}.note{color:#5e6d60}label{display:block;margin:12px 0 6px;font-weight:700}@media print{.controls{display:none}}</style></head><body><h1>🎄 Bingo musical familiar</h1><p>Elige tu número de cartón y toca las canciones a medida que suenen.</p><div class="controls"><label for="choose">Mi cartón</label><select id="choose"></select><button id="clear">Limpiar mis marcas</button></div><h2 id="title"></h2><div id="grid" class="grid"></div><p class="note">✅ Línea: 4 casillas seguidas horizontal, vertical o diagonal. ✅ Bingo: las 16 casillas. Las marcas se guardan en este dispositivo mientras uses el mismo navegador y archivo.</p><script>const cards=${safeJson};const el=id=>document.getElementById(id);const choose=el('choose');cards.forEach((c,i)=>{const opt=document.createElement('option');opt.value=i;opt.textContent='Cartón '+(i+1);choose.append(opt)});const key='bingoNavidad-'+${JSON.stringify(String(state.round.id))};let marks={};try{marks=JSON.parse(localStorage.getItem(key)||'{}')}catch(e){}const save=()=>{try{localStorage.setItem(key,JSON.stringify(marks))}catch(e){}};function draw(){const n=Number(choose.value)||0;el('title').textContent='🎟️ Cartón '+(n+1);const g=el('grid');g.replaceChildren();cards[n].forEach((song,i)=>{const b=document.createElement('button');b.className='tile'+(marks[n]?.includes(i)?' on':'');b.setAttribute('aria-pressed',marks[n]?.includes(i)?'true':'false');const t=document.createElement('strong');t.textContent=song.title;const a=document.createElement('small');a.textContent=song.artist;b.append(t,a);b.addEventListener('click',()=>{let set=new Set(marks[n]||[]);set.has(i)?set.delete(i):set.add(i);marks[n]=[...set];save();draw()});g.append(b)})}choose.addEventListener('change',draw);el('clear').addEventListener('click',()=>{if(confirm('¿Borrar las marcas de este cartón?')){delete marks[choose.value];save();draw()}});draw();<\/script></body></html>`;
    const blob = new Blob([content], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cartones_bingo_navidad.html";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $("linksMsg").textContent =
      "✅ Archivo descargado. Compártelo con tu familia.";
  }
  $("downloadDigital").addEventListener("click", downloadDigital);
  if (state.round) {
    $("cardCount").value = state.round.cards.length;
    drawCards();
    drawDj();
    renderLinks();
  } else {
    $("cardCount").value = "10";
    drawDj();
  }
})();
