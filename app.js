(function () {
  "use strict";

  const KEY = "todoMessage.v2";
  const OLD_KEY = "taskUpdateBuilder.v1";
  const HISTORY_KEY = "todoMessage.history";
  const THEME_KEY = "taskUpdateBuilder.theme";
  const LANG_KEY = "todoMessage.lang";
  const HOLD = "On Hold";

  const $ = (id) => document.getElementById(id);
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* private mode or full */ } },
  };

  // ---------- words ----------
  const WORDS = {
    ar: {
      title: "مهام الفريق", undo: "تراجع", menu: "القائمة", close: "إغلاق",
      paste: "الصق من واتساب", pasteNew: "الصق قائمة جديدة",
      preview: "معاينة", previewHint: "شاهد الرسالة كما ستصل، أو عدّل نصها", copy: "نسخ", add: "مهمة", share: "مشاركة", send: "أرسل لواتساب",
      addTask: "أضف مهمة", addSection: "أضف قسمًا", newSection: "قسم جديد", taskHint: "اكتب المهمة", sectionHint: "بدون عنوان",
      how: ["في واتساب، اضغط مطولًا على رسالة المهام واختر «نسخ».", "ارجع هنا واضغط «الصق من واتساب».", "عدّل ما تريد، ثم أرسلها للفريق."],
      today: "اليوم", tomorrow: "غدًا", yesterday: "أمس", prevDay: "اليوم السابق", nextDay: "اليوم التالي", pickDate: "اختر التاريخ",
      hint: "لحذف مهمة اضغط رقمها أو اسحبها يسارًا. اسحبها يمينًا لنقلها.",
      taskOptions: "خيارات المهمة، اسحب لإعادة الترتيب", sectionOptions: "خيارات القسم",
      task: "المهمة", important: "مهم جدًا", importantHint: "تظهر قبلها VERY IMPORTANT", moveTo: "انقل إلى", up: "حرّك لأعلى", down: "حرّك لأسفل", del: "احذف المهمة",
      section: "القسم", numbering: "الترقيم", none: "بدون", delSection: "احذف القسم ومهامه",
      theme: "المظهر", auto: "تلقائي", light: "فاتح", dark: "داكن", lang: "لغة الواجهة",
      history: "الرسائل السابقة", historyHint: "ارجع لأي رسالة أرسلتها من هنا", historyEmpty: "كل رسالة ترسلها أو تنسخها تُحفظ هنا على هذا الجهاز.",
      install: "أضفه للشاشة الرئيسية", installHint: "يفتح كتطبيق، ويعمل بدون إنترنت",
      installSteps: ["افتح الصفحة في Safari.", "اضغط زر المشاركة في شريط المتصفح.", "اختر «إضافة إلى الشاشة الرئيسية» ثم «إضافة»."],
      clear: "ابدأ قائمة فارغة",
      editRaw: "عدّل النص يدويًا", saveRaw: "احفظ النص",
      pasteHere: "اضغط مطولًا داخل المربع واختر «لصق».", pasteOdd: "النص المنسوخ لا يشبه قائمة مهام. راجعه، ثم حوّله إلى قائمة إن أردت.", pasteUse: "حوّله إلى قائمة",
      loaded: (n) => "جاهزة: " + (n === 1 ? "مهمة واحدة" : n === 2 ? "مهمتان" : n >= 3 && n <= 10 ? n + " مهام" : n + " مهمة"), 
      deleted: "حُذفت المهمة", askTask: "حذف هذه المهمة؟", askSection: (n) => (n ? "حذف القسم وكل مهامه؟" : "حذف هذا القسم؟"), askClear: "حذف القائمة كلها؟", yesDelete: "احذف", cancel: "إلغاء", sectionDeleted: "حُذف القسم", cleared: "القائمة فارغة الآن", moved: (s) => "نُقلت إلى " + s, restored: "رجعت الرسالة السابقة",
      copied: "نُسخت الرسالة", copyFailed: "تعذّر النسخ. افتح المعاينة وانسخ النص منها.",
      nothing: "أضف مهمة واحدة على الأقل أولًا", newDay: "صار تاريخ القائمة اليوم",
    },
    en: {
      title: "Team tasks", undo: "Undo", menu: "Menu", close: "Close",
      paste: "Paste from WhatsApp", pasteNew: "Paste a new list",
      preview: "Preview", previewHint: "See the message as it will arrive, or edit its text", copy: "Copy", add: "Task", share: "Share", send: "Send to WhatsApp",
      addTask: "Add task", addSection: "Add section", newSection: "New section", taskHint: "Write the task", sectionHint: "No title",
      how: ["In WhatsApp, press and hold the task message and choose Copy.", "Come back here and tap Paste from WhatsApp.", "Make your changes, then send it to the team."],
      today: "Today", tomorrow: "Tomorrow", yesterday: "Yesterday", prevDay: "Previous day", nextDay: "Next day", pickDate: "Choose the date",
      hint: "To delete a task, tap its number or swipe left. Swipe right to move it.",
      taskOptions: "Task options, drag to reorder", sectionOptions: "Section options",
      task: "Task", important: "Very important", importantHint: "Adds VERY IMPORTANT before it", moveTo: "Move to", up: "Move up", down: "Move down", del: "Delete task",
      section: "Section", numbering: "Numbering", none: "None", delSection: "Delete section and its tasks",
      theme: "Appearance", auto: "Auto", light: "Light", dark: "Dark", lang: "Interface language",
      history: "Previous messages", historyHint: "Go back to any message you sent from here", historyEmpty: "Every message you send or copy is kept here, on this device.",
      install: "Add to Home Screen", installHint: "Opens like an app and works offline",
      installSteps: ["Open this page in Safari.", "Tap the Share button in the browser bar.", "Choose Add to Home Screen, then Add."],
      clear: "Start an empty list",
      editRaw: "Edit the text by hand", saveRaw: "Save text",
      pasteHere: "Press and hold inside the box and choose Paste.", pasteOdd: "The copied text does not look like a task list. Check it, then turn it into a list if you want.", pasteUse: "Turn into a list",
      loaded: (n) => "Ready: " + n + (n === 1 ? " task" : " tasks"), 
      deleted: "Task deleted", askTask: "Delete this task?", askSection: (n) => (n ? "Delete this section and all its tasks?" : "Delete this section?"), askClear: "Delete the whole list?", yesDelete: "Delete", cancel: "Cancel", sectionDeleted: "Section deleted", cleared: "The list is empty now", moved: (s) => "Moved to " + s, restored: "Previous message restored",
      copied: "Message copied", copyFailed: "Could not copy. Open the preview and copy the text there.",
      nothing: "Add at least one task first", newDay: "The list date is now today",
    },
  };
  let lang = store.get(LANG_KEY) === "en" ? "en" : "ar";
  const t = (key, arg) => (typeof WORDS[lang][key] === "function" ? WORDS[lang][key](arg) : WORDS[lang][key]);

  // ---------- helpers ----------
  const uid = () => Math.random().toString(36).slice(2, 10);
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const today = () => iso(new Date());
  const toDate = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const shift = (s, days) => { const d = toDate(s); d.setDate(d.getDate() + days); return iso(d); };

  /** h("button.chip", { onclick }, "text", node) */
  function h(tag, props, ...kids) {
    const [name, ...classes] = tag.split(".");
    const el = document.createElement(name);
    if (classes.length) el.className = classes.join(" ");
    if (name === "button") el.type = "button";
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null) continue;
      if (k.startsWith("on") || k in el && k !== "list") el[k] = v;
      else el.setAttribute(k, v);
    }
    el.append(...kids.filter((k) => k != null && k !== false));
    return el;
  }
  function icon(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", "#i-" + name);
    svg.append(use);
    return svg;
  }

  // ---------- state ----------
  const newSection = (title, style) => ({ id: uid(), title, style, colon: true, gap: style === "letters", items: [] });
  const newItem = (text, extra) => ({ id: uid(), text: text || "", important: false, ...extra });
  const blank = () => ({ date: today(), dateSetOn: today(), intro: "", sections: [newSection("To Do", "numbers"), newSection(HOLD, "stars")] });

  function normalise(raw) {
    const s = { ...blank(), date: raw.date, dateSetOn: raw.dateSetOn, intro: String(raw.intro || "") };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.date)) s.date = today();
    s.sections = (Array.isArray(raw.sections) ? raw.sections : []).map((sec) => ({
      ...newSection(String(sec.title || ""), sec.style || "numbers"), ...sec,
      id: sec.id || uid(),
      items: (Array.isArray(sec.items) ? sec.items : [])
        .filter((i) => i.text && !i.done) // "done" was a crossed-out task in an earlier version
        .map((i) => ({ id: i.id || uid(), text: String(i.text), important: !!i.important })),
    }));
    if (!s.sections.length) s.sections = blank().sections;
    return s;
  }
  function load() {
    try {
      const saved = JSON.parse(store.get(KEY));
      if (saved) return normalise(saved);
      const old = JSON.parse(store.get(OLD_KEY)); // the previous version of this site
      if (old && Array.isArray(old.sections)) return normalise({ date: old.date, dateSetOn: null, sections: old.sections });
    } catch (e) { /* unreadable: start clean */ }
    return blank();
  }

  let state = load();
  const undoStack = [];
  let saveTimer = 0;
  let typing = null; // the field whose typing is already covered by one undo step

  function save() {
    clearTimeout(saveTimer);
    saveTimer = 0;
    store.set(KEY, JSON.stringify(state));
    $("sendBtn").href = "https://wa.me/?text=" + encodeURIComponent(message());
  }
  /** Nothing is written or rebuilt while letters are arriving; it waits for a pause. */
  function saveSoon() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 400);
    drawLive();
  }
  const saveNow = () => { if (saveTimer) save(); };

  function remember() {
    const s = JSON.stringify(state);
    if (undoStack[undoStack.length - 1] !== s) undoStack.push(s);
    if (undoStack.length > 60) undoStack.shift();
    $("undoBtn").disabled = false;
  }
  /** Every structural edit goes through here: undoable, drawn, saved. */
  function change(edit, focus) {
    typing = null;
    remember();
    edit();
    render(focus);
    save();
  }
  function undo() {
    const now = JSON.stringify(state);
    while (undoStack[undoStack.length - 1] === now) undoStack.pop(); // a step that changed nothing
    $("undoBtn").disabled = !undoStack.length;
    if (!undoStack.length) return;
    typing = null;
    state = JSON.parse(undoStack.pop());
    hideToast();
    render();
    save();
  }

  const message = () => Message.build(state);
  const allItems = () => state.sections.flatMap((s) => s.items);
  const hasTasks = () => allItems().some((i) => i.text.trim());
  const getSection = (id) => state.sections.find((s) => s.id === id);
  const isHold = (s) => /^((on )?hold|معلقة?|المعلقة?)$/i.test(s.title.trim());
  function locate(id) {
    for (const section of state.sections) {
      const index = section.items.findIndex((i) => i.id === id);
      if (index >= 0) return { section, index, item: section.items[index] };
    }
    return null;
  }

  // ---------- drawing ----------
  // Sections and tasks keep their elements for life. A redraw touches only what differs,
  // so the keyboard stays open and the page does not move.
  const rows = new Map();
  const blocks = new Map();
  let ui = {};
  const sizesItself = CSS.supports("field-sizing", "content");
  const wide = matchMedia("(min-width: 940px)");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  function buildPage() {
    rows.clear();
    blocks.clear();
    const introBox = h("textarea", { rows: 1, dir: "auto" });
    bindText(introBox, "intro", (v) => { state.intro = v; });
    ui = {
      date: buildDate(),
      how: h("ol.how", {}, ...t("how").map((s) => h("li", {}, s))),
      introBox,
      intro: h("div.intro", {}, introBox),
      sections: h("div", {}),
    };
    $("receipt").replaceChildren(ui.date.el, ui.how, ui.intro, ui.sections);
  }

  /** Makes `parent` hold exactly `nodes`, moving as little as possible. */
  function patch(parent, nodes) {
    const keep = new Set(nodes);
    [...parent.children].forEach((n) => { if (!keep.has(n)) n.remove(); });
    let at = parent.firstElementChild;
    nodes.forEach((n) => {
      if (n === at) at = at.nextElementSibling;
      else parent.insertBefore(n, at);
    });
  }

  function render(focus) {
    const active = document.activeElement;
    const used = state.sections.some((s) => s.items.length);
    const text = state.sections.map((s) => s.title + s.items.map((i) => i.text).join("")).join("");
    const arabic = (text.match(/[\u0600-\u06FF]/g) || []).length;
    const latin = (text.match(/[A-Za-z]/g) || []).length;
    // The slip follows the direction of the message, not of the interface.
    $("receipt").dir = hasTasks() ? (arabic > latin ? "rtl" : "ltr") : document.documentElement.dir;

    document.body.classList.toggle("filled", used);
    document.body.classList.toggle("empty", !used);
    $("pasteBtn").lastElementChild.textContent = used ? t("pasteNew") : t("paste");
    $("undoBtn").disabled = !undoStack.length;
    $("hint").hidden = !used;
    ui.how.hidden = used;
    ui.intro.hidden = !state.intro;
    const resize = [];
    if (ui.introBox.value !== state.intro) { ui.introBox.value = state.intro; resize.push(ui.introBox); }
    ui.date.paint();

    patch(ui.sections, state.sections.map((s) => drawSection(s, resize)));
    const ids = new Set(allItems().map((i) => i.id));
    rows.forEach((_, id) => { if (!ids.has(id)) rows.delete(id); });
    blocks.forEach((_, id) => { if (!getSection(id)) blocks.delete(id); });
    fit(resize);
    drawLive();

    if (focus) {
      const box = rows.get(focus.id).box;
      box.focus();
      const at = focus.at == null ? box.value.length : focus.at;
      box.setSelectionRange(at, at);
    } else if (active && active !== document.activeElement && active.isConnected && active.matches("#receipt textarea, #receipt input")) {
      active.focus({ preventScroll: true });
    }
  }

  /** Heights for browsers without field-sizing: all writes, then all reads, then all writes. */
  function fit(boxes) {
    if (sizesItself || !boxes.length) return;
    boxes.forEach((b) => { b.style.height = "auto"; });
    const heights = boxes.map((b) => b.scrollHeight);
    boxes.forEach((b, i) => { b.style.height = heights[i] + "px"; });
  }

  let liveFrame = 0;
  function drawLive() {
    if (!wide.matches || liveFrame) return;
    liveFrame = requestAnimationFrame(() => { liveFrame = 0; $("live").replaceChildren(bubble(message())); });
  }

  function buildDate() {
    const day = h("div.day", {});
    const rel = h("div.rel", { dir: "auto" });
    const paint = () => {
      const gap = Math.round((toDate(state.date) - toDate(today())) / 864e5);
      const near = { "-1": "yesterday", 0: "today", 1: "tomorrow" }[gap];
      day.textContent = Message.formatDate(state.date);
      rel.textContent = near ? t(near) : toDate(state.date).toLocaleDateString(lang === "ar" ? "ar" : "en", { weekday: "long" });
      rel.classList.toggle("off", gap < 0);
      if (input.value !== state.date) input.value = state.date;
    };
    const set = (date) => {
      if (typing !== "date") { remember(); typing = "date"; }
      state.date = date;
      state.dateSetOn = today();
      paint();
      saveSoon();
    };
    const input = h("input", {
      type: "date", "aria-label": t("pickDate"),
      onchange: () => { if (input.value && input.value !== state.date) set(input.value); },
      onclick: () => { try { input.showPicker(); } catch (err) { /* opens by itself */ } },
    });
    return {
      paint,
      el: h("div.date", {},
        h("button.step", { "aria-label": t("prevDay"), onclick: () => set(shift(state.date, -1)) }, icon("left")),
        h("div.pick", {}, day, rel, input),
        h("button.step", { "aria-label": t("nextDay"), onclick: () => set(shift(state.date, 1)) }, icon("right"))),
    };
  }

  /** The typing path. Keep it to an assignment: every letter passes through here. */
  function bindText(box, key, apply) {
    let length = 0;
    box.addEventListener("focus", () => { typing = null; length = box.value.length; });
    box.addEventListener("input", () => {
      if (typing !== key) { remember(); typing = key; }
      apply(box.value);
      if (!sizesItself && box.tagName === "TEXTAREA") {
        if (box.value.length < length) fit([box]);
        else if (box.scrollHeight > box.clientHeight) box.style.height = box.scrollHeight + "px";
      }
      length = box.value.length;
      saveSoon();
    });
  }

  function drawSection(section, resize) {
    let block = blocks.get(section.id);
    if (!block) blocks.set(section.id, block = buildSection(section.id));
    if (block.title.value !== section.title) block.title.value = section.title;
    block.count.textContent = section.items.length > 1 ? section.items.length : "";
    patch(block.list, section.items.map((item, i) => drawTask(section, item, i, resize)));
    return block.el;
  }
  function buildSection(id) {
    const title = h("input", { type: "text", placeholder: t("sectionHint"), dir: "auto", "aria-label": t("section"), enterKeyHint: "done", autocomplete: "off" });
    title.onkeydown = (e) => { if (e.key === "Enter") title.blur(); };
    bindText(title, id, (v) => { getSection(id).title = v; });
    const count = h("span.count", {});
    const list = h("ul.list", {});
    list.dataset.list = id;
    const el = h("section.section", {},
      h("div.section-head", {}, title, count,
        h("button.icon-btn", { "aria-label": t("sectionOptions"), onclick: () => sectionSheet(id) }, icon("more"))),
      list,
      h("button.add-task", { onclick: () => addTask(id) }, icon("plus"), h("span", {}, t("addTask"))));
    return { el, title, count, list };
  }

  function drawTask(section, item, index, resize) {
    let row = rows.get(item.id);
    if (!row) { rows.set(item.id, row = buildTask(item.id)); resize.push(row.box); }
    if (row.box.value !== item.text) { row.box.value = item.text; resize.push(row.box); }
    direct(row.box);
    row.tag.hidden = !item.important;
    const label = { numbers: String(index + 1), letters: Message.letter(index), stars: "•", none: "" }[section.style];
    if (row.label.textContent !== label) row.label.textContent = label;
    return row.el;
  }
  // An empty field takes the direction of the slip; a filled one, of its own text.
  function direct(box) {
    const dir = box.value ? "auto" : "";
    if (box.dir !== dir) box.dir = dir;
  }
  function buildTask(id) {
    const box = h("textarea", { rows: 1, placeholder: t("taskHint"), "aria-label": t("task"), enterKeyHint: "enter", autocapitalize: "sentences" });
    box.dataset.item = id;
    bindText(box, id, (v) => { locate(id).item.text = v; direct(box); });
    box.addEventListener("keydown", (e) => taskKeys(e, id, box));
    box.addEventListener("paste", (e) => pasteIntoTask(e, id, box));
    const label = h("span", {});
    const tag = h("span.tag", {}, "VERY IMPORTANT");
    const grip = h("button.grip", { "aria-label": t("taskOptions"), onclick: () => taskSheet(id) }, icon("grip"));
    const face = h("div.face", {},
      h("button.mark", { "aria-label": t("del"), onclick: () => askDeleteTask(id) }, label),
      h("div.body", { onclick: (e) => { if (e.target !== box) box.focus(); } }, tag, box),
      grip);
    const under = h("div.under", { "aria-hidden": "true" });
    const el = h("li.task", {}, under, face);
    el.dataset.row = id;
    makeDraggable(grip, el);
    makeSwipeable(el, face, under, box, id);
    return { el, box, label, tag };
  }

  // ---------- bubble ----------
  function bubble(text) {
    const el = h("div.bubble", {});
    text.split("\n").forEach((line) => {
      const row = h("div", { dir: "auto" });
      line.split(/(\*[^\s*](?:[^*]*[^\s*])?\*)/).forEach((part, i) => {
        if (part) row.append(i % 2 ? h("strong", {}, part.slice(1, -1)) : part.replace(/^\* /, "• "));
      });
      el.append(row);
    });
    return el;
  }

  // ---------- editing ----------
  function addTask(sectionId) {
    const section = getSection(sectionId);
    const last = section.items[section.items.length - 1];
    if (last && !last.text.trim()) { rows.get(last.id).box.focus(); return; }
    const item = newItem();
    change(() => { section.items.push(item); }, { id: item.id });
  }

  function deleteTask(id) {
    const { section, index } = locate(id);
    const el = rows.get(id).el;
    const height = el.offsetHeight;
    const below = [];
    for (let n = el.nextElementSibling; n; n = n.nextElementSibling) below.push(n);
    for (let n = el.closest(".list").nextElementSibling; n; n = n.nextElementSibling) below.push(n);
    for (let n = el.closest(".section").nextElementSibling; n; n = n.nextElementSibling) below.push(n);

    change(() => { section.items.splice(index, 1); });
    if (!calm.matches) below.forEach((n) => n.animate([{ transform: "translateY(" + height + "px)" }, { transform: "none" }], { duration: 130, easing: "ease-out" }));
    undoToast(t("deleted"));
  }
  function askDeleteTask(id) {
    const { item } = locate(id);
    if (!item.text.trim()) { closeSheet(); deleteTask(id); return; } // nothing to lose
    confirmDelete(t("askTask"), item.text, () => deleteTask(id));
  }

  /** To "On Hold", or back from it to the first list. */
  function moveTarget(section) {
    if (isHold(section)) return state.sections.find((s) => !isHold(s)) || null;
    return state.sections.find(isHold) || newSection(HOLD, "stars");
  }
  function moveTask(id, target) {
    const { section, index, item } = locate(id);
    change(() => {
      section.items.splice(index, 1);
      if (!state.sections.includes(target)) state.sections.push(target);
      target.items.push(item);
    });
    undoToast(t("moved", target.title || t("sectionHint")));
  }

  function taskKeys(e, id, box) {
    if (e.isComposing) return;
    const { section, index, item } = locate(id);
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!box.value.trim()) { box.blur(); return; }
      const head = box.value.slice(0, box.selectionStart).trim();
      const next = newItem(head ? box.value.slice(box.selectionEnd).trim() : "");
      change(() => {
        if (head) item.text = head;
        section.items.splice(head ? index + 1 : index, 0, next); // caret at the start: a line above
      }, { id: next.id, at: 0 });
    } else if (e.key === "Backspace" && !box.value) {
      e.preventDefault();
      const prev = section.items[index - 1];
      change(() => { section.items.splice(index, 1); }, prev && { id: prev.id });
    }
  }

  /** Several copied lines pasted into a task become several tasks. */
  function pasteIntoTask(e, id, box) {
    const text = e.clipboardData && e.clipboardData.getData("text/plain");
    if (!text || !/\n/.test(text.trim())) return;
    e.preventDefault();
    const parsed = Message.parse(text);
    if (parsed.date) { importText(text); return; } // a whole message
    const items = parsed.sections.flatMap((s) => s.items).map((i) => newItem(i.text, { important: i.important }));
    if (parsed.intro) items.unshift(newItem(parsed.intro));
    if (!items.length) return;
    const { section, index } = locate(id);
    const filled = !!box.value.trim();
    change(() => { section.items.splice(filled ? index + 1 : index, filled ? 0 : 1, ...items); }, { id: items[items.length - 1].id });
  }

  const onReceipt = $("receipt");
  onReceipt.addEventListener("focusin", (e) => {
    if (e.target.matches("textarea, input[type=text]")) document.body.classList.add("typing");
  });
  onReceipt.addEventListener("focusout", (e) => {
    typing = null;
    const id = e.target.dataset.item;
    // After the tap that caused this has landed.
    setTimeout(() => {
      const now = document.activeElement;
      if (!now || !now.matches("#receipt textarea, #receipt input[type=text]")) document.body.classList.remove("typing");
      const at = id && locate(id);
      if (at && !at.item.text.trim() && (!now || now.dataset.item !== id)) {
        at.section.items.splice(at.index, 1); // a task left empty does not stay behind
        render();
      }
      if (saveTimer || at) save();
    }, 120);
  });

  // ---------- swipe: left deletes, right moves ----------
  function makeSwipeable(el, face, under, box, id) {
    const ARM = 84;
    face.addEventListener("pointerdown", (down) => {
      if (down.pointerType !== "touch" || !down.isPrimary) return;
      if (down.clientX < 28 || document.activeElement === box || down.target.closest(".grip")) return; // the screen edge is the phone's own "back"
      let dx = 0;
      let on = false;
      let target = null;
      const show = () => {
        const side = dx < 0 ? "delete" : "move";
        if (el.dataset.swipe !== side) {
          el.dataset.swipe = side;
          target = side === "move" ? moveTarget(locate(id).section) : null;
          if (side === "delete") under.replaceChildren(h("span", {}, t("del")), icon("trash"));
          else under.replaceChildren(icon(target && isHold(target) ? "pause" : "undo"), h("span", { dir: "auto" }, target ? target.title || t("sectionHint") : ""));
        }
        if (side === "move" && !target) dx = 0;
        el.classList.toggle("armed", Math.abs(dx) > ARM);
        face.style.transform = "translateX(" + dx + "px)";
      };
      const move = (e) => {
        if (e.pointerId !== down.pointerId) return;
        dx = e.clientX - down.clientX;
        const dy = Math.abs(e.clientY - down.clientY);
        if (!on) {
          if (dy > 10) { stop(); return; }
          if (Math.abs(dx) < 12) return;
          on = true;
          try { face.setPointerCapture(down.pointerId); } catch (err) { /* already gone */ }
        }
        show();
      };
      const stop = () => {
        face.removeEventListener("pointermove", move);
        face.removeEventListener("pointerup", end);
        face.removeEventListener("pointercancel", end);
      };
      const end = (e) => {
        if (e.pointerId !== down.pointerId) return;
        stop();
        if (!on) return;
        swallowClick();
        const act = e.type === "pointerup" && Math.abs(dx) > ARM;
        const reset = () => { face.style.transform = ""; delete el.dataset.swipe; el.classList.remove("armed"); };
        if (act) {
          reset();
          if (dx < 0) askDeleteTask(id); else moveTask(id, target);
          return;
        }
        const from = face.style.transform;
        face.style.transform = "";
        if (calm.matches) reset();
        else face.animate([{ transform: from }, { transform: "none" }], { duration: 110, easing: "ease-out" }).onfinish = reset;
      };
      face.addEventListener("pointermove", move);
      face.addEventListener("pointerup", end);
      face.addEventListener("pointercancel", end);
    });
  }
  /** The click that ends a gesture must not press what is under the finger. */
  function swallowClick() {
    const eat = (c) => { c.stopPropagation(); c.preventDefault(); };
    const stop = () => { removeEventListener("click", eat, true); removeEventListener("pointerdown", stop, true); };
    addEventListener("click", eat, { capture: true, once: true });
    addEventListener("pointerdown", stop, true); // a new tap is meant, however soon it comes
    setTimeout(stop, 60);
  }

  // ---------- drag to reorder ----------
  function makeDraggable(grip, row) {
    grip.addEventListener("contextmenu", (e) => e.preventDefault());
    grip.addEventListener("pointerdown", (down) => {
      if (down.button) return;
      const startY = down.clientY;
      let drag = null;
      let y = startY;
      let frame = 0;
      try { grip.setPointerCapture(down.pointerId); } catch (e) { /* pointer already gone */ }

      const lift = () => {
        const box = row.getBoundingClientRect();
        const ghost = row.cloneNode(true);
        ghost.classList.add("lifted");
        ghost.dir = onReceipt.dir;
        ghost.querySelector("textarea").value = row.querySelector("textarea").value;
        Object.assign(ghost.style, { left: box.left + "px", top: box.top + "px", width: box.width + "px" });
        const slot = h("li.slot", {});
        slot.style.height = Math.min(box.height, 90) + "px";
        document.body.append(ghost);
        row.after(slot);
        row.classList.add("dragging");
        drag = { ghost, slot, moved: false };
        frame = requestAnimationFrame(tick);
      };
      const place = () => {
        const lists = [...document.querySelectorAll("#receipt .list")];
        const list = lists.find((l) => y < l.closest(".section").getBoundingClientRect().bottom) || lists[lists.length - 1];
        const before = [...list.children].find((r) => {
          if (r === row || r === drag.slot) return false;
          const b = r.getBoundingClientRect();
          return y < b.top + b.height / 2;
        });
        if (before ? drag.slot.nextElementSibling !== before : list.lastElementChild !== drag.slot) list.insertBefore(drag.slot, before || null);
      };
      const tick = () => { // once per frame, however many moves arrive
        const edge = 110;
        const speed = y < edge ? y - edge : y > innerHeight - edge - 60 ? y - (innerHeight - edge - 60) : 0;
        if (speed) scrollBy(0, speed / 8);
        if (speed || drag.moved) {
          drag.moved = false;
          drag.ghost.style.transform = "translateY(" + (y - startY) + "px)";
          place();
        }
        frame = requestAnimationFrame(tick);
      };
      const move = (e) => {
        if (e.pointerId !== down.pointerId) return;
        y = e.clientY;
        if (!drag && Math.abs(y - startY) > 6) lift();
        if (drag) { e.preventDefault(); drag.moved = true; }
      };
      const end = (e) => {
        if (e.pointerId !== down.pointerId) return;
        grip.removeEventListener("pointermove", move);
        grip.removeEventListener("pointerup", end);
        grip.removeEventListener("pointercancel", end);
        if (!drag) return;
        cancelAnimationFrame(frame);
        swallowClick();
        place();
        const target = drag.slot.parentElement.dataset.list;
        const index = [...drag.slot.parentElement.children].filter((r) => r !== row).indexOf(drag.slot);
        const from = locate(row.dataset.row);
        drag.ghost.remove();
        drag.slot.remove();
        row.classList.remove("dragging");
        if (e.type === "pointercancel" || (from.section.id === target && from.index === index)) return;
        change(() => {
          from.section.items.splice(from.index, 1);
          getSection(target).items.splice(index, 0, from.item);
        });
      };
      grip.addEventListener("pointermove", move);
      grip.addEventListener("pointerup", end);
      grip.addEventListener("pointercancel", end);
    });
  }

  // ---------- toast ----------
  let toastTimer;
  function toast(text, action, run) {
    const el = $("toast");
    const [span, button] = el.children;
    span.textContent = text;
    button.hidden = !action;
    button.textContent = action || "";
    button.onclick = () => { hideToast(); run(); };
    // Above an open sheet if there is one: a modal dialog covers everything else.
    ($("sheet").open ? $("sheet") : document.body).append(el);
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, action ? 6500 : 3200);
  }
  function hideToast() { $("toast").hidden = true; }
  const undoToast = (text) => toast(text, t("undo"), undo);

  // ---------- sheets ----------
  const sheet = $("sheet");
  function openSheet(title, ...body) {
    hideToast();
    document.body.append($("toast"));
    const head = h("div.sheet-head", {}, h("h2", { id: "sheetTitle" }, title),
      h("button.icon-btn", { "aria-label": t("close"), onclick: closeSheet }, icon("close")));
    sheet.replaceChildren(head, h("div.sheet-body", {}, ...body));
    if (!sheet.open) {
      sheet.tabIndex = -1;
      sheet.showModal();
      sheet.focus();
    }
    sheet.scrollTop = 0;
  }
  function closeSheet() {
    document.body.append($("toast"));
    sheet.close();
  }
  sheet.addEventListener("click", (e) => {
    if (e.target !== sheet) return;
    const b = sheet.getBoundingClientRect();
    if (e.clientY < b.top || e.clientY > b.bottom || e.clientX < b.left || e.clientX > b.right) closeSheet();
  });

  function confirmDelete(question, text, run) {
    openSheet(question,
      text && h("p.quote", { dir: "auto" }, text),
      h("button.wide.delete", { onclick: () => { closeSheet(); run(); } }, t("yesDelete")),
      h("button.wide.plain", { onclick: closeSheet }, t("cancel")));
  }

  const rowButton = (name, text, onclick, small, extra) =>
    h("button.row" + ((extra && extra.danger) ? ".danger" : ""), { onclick, disabled: !!(extra && extra.disabled) }, icon(name), h("span", {}, text, small && h("small", {}, small)));
  const choice = (options, current, pick) =>
    h("div.chips.even", {}, ...options.map(([value, label]) => h("button.chip", { "aria-pressed": String(value === current), onclick: () => pick(value) }, label)));

  function taskSheet(id) {
    const at = locate(id);
    if (!at) return;
    const { section, index, item } = at;
    const reorder = (to) => { closeSheet(); change(() => { section.items.splice(to, 0, section.items.splice(index, 1)[0]); }); };
    const others = state.sections.filter((s) => s !== section);
    if (!state.sections.some(isHold)) others.push(newSection(HOLD, "stars"));
    openSheet(t("task"),
      item.text && h("p.quote", { dir: "auto" }, item.text),
      h("div.label", {}, t("moveTo")),
      h("div.chips", {}, ...others.map((s) => h("button.chip", { onclick: () => { closeSheet(); moveTask(id, s); } }, s.title || t("sectionHint")))),
      h("label.row", {}, icon("flag"), h("span", {}, t("important"), h("small", {}, t("importantHint"))),
        h("input.switch", { type: "checkbox", checked: item.important, onchange: () => { closeSheet(); change(() => { item.important = !item.important; }); } })),
      rowButton("up", t("up"), () => reorder(index - 1), null, { disabled: index === 0 }),
      rowButton("down", t("down"), () => reorder(index + 1), null, { disabled: index === section.items.length - 1 }),
      rowButton("trash", t("del"), () => askDeleteTask(id), null, { danger: true }));
  }

  function sectionSheet(id) {
    const index = state.sections.findIndex((s) => s.id === id);
    const section = state.sections[index];
    const act = (edit) => { closeSheet(); change(edit); };
    const swap = (to) => act(() => { state.sections.splice(to, 0, state.sections.splice(index, 1)[0]); });
    openSheet(section.title || t("section"),
      h("div.label", {}, t("numbering")),
      choice([["numbers", "1 2 3"], ["letters", "A B C"], ["stars", "• • •"], ["none", t("none")]], section.style,
        (style) => act(() => { section.style = style; section.gap = style === "letters"; })),
      h("div.label", {}),
      rowButton("up", t("up"), () => swap(index - 1), null, { disabled: index === 0 }),
      rowButton("down", t("down"), () => swap(index + 1), null, { disabled: index === state.sections.length - 1 }),
      rowButton("trash", t("delSection"), () => confirmDelete(t("askSection", section.items.length), section.title, () => {
        change(() => { state.sections.splice(index, 1); });
        undoToast(t("sectionDeleted"));
      }), null, { danger: true, disabled: state.sections.length === 1 }));
  }

  function previewSheet() {
    openSheet(t("preview"), h("div.chat", {}, bubble(message())),
      h("button.wide.plain", { onclick: rawSheet }, t("editRaw")));
  }
  function rawSheet() {
    const box = h("textarea.field", { value: message(), dir: "auto" });
    openSheet(t("editRaw"), box, h("button.wide", {
      onclick: () => { change(() => applyRaw(box.value)); previewSheet(); },
    }, t("saveRaw")));
  }
  /** Hand-edited text becomes the list again; empty sections, which the text cannot show, stay. */
  function applyRaw(text) {
    const parsed = Message.parse(text);
    const next = parsed.sections.map(fromParsed);
    state.sections.forEach((old) => {
      if (!old.items.length && !next.some((s) => s.title.trim() === old.title.trim())) next.push(old);
    });
    if (parsed.date) { state.date = parsed.date; state.dateSetOn = today(); }
    state.intro = parsed.intro;
    state.sections = next.length ? next : blank().sections;
  }

  function menuSheet() {
    const theme = store.get(THEME_KEY);
    const standalone = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
    openSheet(t("menu"),
      rowButton("eye", t("preview"), previewSheet, t("previewHint")),
      rowButton("clock", t("history"), historySheet, t("historyHint")),
      !standalone && rowButton("phone", t("install"), installSheet, t("installHint")),
      rowButton("trash", t("clear"), () => confirmDelete(t("askClear"), "", () => {
        change(() => { state = blank(); });
        undoToast(t("cleared"));
      }), null, { danger: true, disabled: !hasTasks() }),
      h("div.label", {}, t("theme")),
      choice([["auto", t("auto")], ["light", t("light")], ["dark", t("dark")]], theme === "light" || theme === "dark" ? theme : "auto",
        (v) => { store.set(THEME_KEY, v); applyTheme(); menuSheet(); }),
      h("div.label", {}, t("lang")),
      choice([["ar", "العربية"], ["en", "English"]], lang, (v) => { lang = v; store.set(LANG_KEY, v); applyLang(); menuSheet(); }));
  }
  let installPrompt = null;
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installPrompt = e; });
  function installSheet() {
    if (installPrompt) { closeSheet(); installPrompt.prompt(); installPrompt = null; return; }
    openSheet(t("install"), h("ol.steps", {}, ...t("installSteps").map((s) => h("li", {}, s))));
  }

  // ---------- history ----------
  function readHistory() { try { return JSON.parse(store.get(HISTORY_KEY)) || []; } catch (e) { return []; } }
  function keepInHistory(text) {
    const list = readHistory().filter((m) => m.text !== text);
    list.unshift({ at: Date.now(), text });
    store.set(HISTORY_KEY, JSON.stringify(list.slice(0, 20)));
  }
  function historySheet() {
    const list = readHistory();
    if (!list.length) { openSheet(t("history"), h("p", {}, t("historyEmpty"))); return; }
    openSheet(t("history"), ...list.map((m) => {
      const when = new Date(m.at).toLocaleString(lang === "ar" ? "ar-u-nu-latn" : "en-GB", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
      const first = Message.parse(m.text).sections.flatMap((s) => s.items.map((i) => i.text)).join(" · ").replace(/\n/g, " ");
      return h("button.row", { onclick: () => { closeSheet(); importText(m.text, t("restored")); } }, icon("clock"), h("span", {}, when, h("small", { dir: "auto" }, first)));
    }));
  }

  // ---------- paste in ----------
  const fromParsed = (s) => ({ ...newSection(s.title, s.style), colon: s.colon, gap: s.gap, items: s.items.map((i) => newItem(i.text, { important: i.important })) });

  function importText(text, note) {
    const parsed = Message.parse(text);
    if (!parsed.sections.length) return;
    change(() => {
      // Yesterday's list becomes today's; a date that is still ahead is kept.
      const date = parsed.date && parsed.date > today() ? parsed.date : today();
      state = { ...blank(), date, intro: parsed.intro, sections: parsed.sections.map(fromParsed) };
    });
    scrollTo(0, 0);
    undoToast(note || t("loaded", allItems().length));
  }

  function pasteSheet(text) {
    const box = h("textarea.field", { value: text || "", dir: "auto" });
    const use = () => { if (box.value.trim()) { closeSheet(); importText(box.value); } };
    box.addEventListener("paste", (e) => {
      const pasted = e.clipboardData && e.clipboardData.getData("text/plain");
      if (box.value.trim() || !pasted || !Message.parse(pasted).structured) return;
      e.preventDefault();
      box.value = pasted;
      use();
    });
    openSheet(t("paste"), h("p", {}, text ? t("pasteOdd") : t("pasteHere")), box, h("button.wide", { onclick: use }, t("pasteUse")));
    if (!text) box.focus();
  }
  async function pasteFromClipboard() {
    let text = "";
    try { text = await navigator.clipboard.readText(); } catch (e) { /* refused or unsupported: paste by hand */ }
    if (text.trim() && Message.parse(text).structured) importText(text);
    else pasteSheet(text.trim() && text);
  }

  // ---------- send out ----------
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const box = h("textarea", { value: text, readOnly: true });
      box.style.cssText = "position:fixed;top:0;opacity:0;font-size:16px";
      document.body.append(box);
      box.select();
      box.setSelectionRange(0, text.length);
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { /* reported below */ }
      box.remove();
      return ok;
    }
  }
  function ready() {
    if (hasTasks()) return true;
    toast(t("nothing"));
    return false;
  }

  // A real link: iOS hands wa.me to the WhatsApp app, which then asks which chat.
  $("sendBtn").addEventListener("click", (e) => {
    if (!ready()) { e.preventDefault(); return; }
    save(); // also refreshes the link
    const text = message();
    copyText(text); // spare copy, if the chat has to be opened by hand
    setTimeout(() => keepInHistory(text));
  });
  $("copyBtn").addEventListener("click", async () => {
    if (!ready()) return;
    const text = message();
    const ok = await copyText(text);
    if (ok) keepInHistory(text);
    toast(ok ? t("copied") : t("copyFailed"));
  });
  $("shareBtn").addEventListener("click", async () => {
    if (!ready()) return;
    const text = message();
    try { await navigator.share({ text }); keepInHistory(text); } catch (e) { /* closed without sharing */ }
  });
  $("shareBtn").hidden = !navigator.share;
  // On a computer the page stays open next to WhatsApp Web.
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) $("sendBtn").target = "_blank";

  // ---------- page ----------
  function applyTheme() {
    const saved = store.get(THEME_KEY);
    const theme = saved === "light" || saved === "dark" ? saved : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#0f1d23" : "#d5e2e6";
  }
  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = $("appTitle").textContent = t("title");
    [["addBtn", "add"], ["copyBtn", "copy"], ["shareBtn", "share"], ["sendBtn", "send"], ["addSectionBtn", "addSection"]]
      .forEach(([id, key]) => { $(id).lastElementChild.textContent = t(key); });
    $("undoBtn").setAttribute("aria-label", t("undo"));
    $("menuBtn").setAttribute("aria-label", t("menu"));
    $("hint").textContent = t("hint");
    buildPage();
    render();
    save();
  }
  /** A new morning: bring the date forward. */
  function newDay() {
    const now = today();
    if (state.date >= now || state.dateSetOn === now) { ui.date.paint(); return; }
    change(() => { state.date = now; });
    if (hasTasks()) undoToast(t("newDay"));
  }

  $("undoBtn").onclick = undo;
  $("menuBtn").onclick = menuSheet;
  $("pasteBtn").onclick = pasteFromClipboard;
  $("addBtn").onclick = () => addTask(state.sections[0].id);
  $("addSectionBtn").onclick = () => {
    const section = newSection(t("newSection"), "numbers");
    change(() => { state.sections.push(section); });
    const input = blocks.get(section.id).title;
    input.focus();
    input.select();
  };
  // Ctrl/Cmd+V anywhere outside a field loads the message.
  document.addEventListener("paste", (e) => {
    if (sheet.open || /^(TEXTAREA|INPUT)$/.test(e.target.tagName)) return;
    const text = e.clipboardData.getData("text/plain");
    if (!text.trim()) return;
    e.preventDefault();
    if (Message.parse(text).structured) importText(text); else pasteSheet(text);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) saveNow(); else newDay(); });
  addEventListener("pagehide", saveNow);
  wide.addEventListener("change", drawLive);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
  let width = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth === width) return; // the keyboard only changes the height
    width = innerWidth;
    fit([...document.querySelectorAll("#receipt textarea")]);
  });

  applyTheme();
  applyLang();
  newDay();

  // Text shared to the installed app (Android) or sent by an iPhone Shortcut.
  const shared = new URLSearchParams(location.search).get("text");
  if (shared) {
    history.replaceState(null, "", location.pathname);
    if (Message.parse(shared).structured) importText(shared); else pasteSheet(shared);
  }

  if ("serviceWorker" in navigator && isSecureContext) {
    // A newer version arrived while opening: switch to it now, unless work has started.
    let touched = false;
    addEventListener("pointerdown", () => { touched = true; }, { once: true, capture: true });
    addEventListener("keydown", () => { touched = true; }, { once: true, capture: true });
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.addEventListener("controllerchange", () => { if (!touched) { saveNow(); location.reload(); } }, { once: true });
    }
    navigator.serviceWorker.register("sw.js");
  }
})();
