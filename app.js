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
      preview: "معاينة", copy: "نسخ", share: "مشاركة", send: "أرسل لواتساب",
      addTask: "أضف مهمة", addSection: "أضف قسمًا", newSection: "قسم جديد", taskHint: "اكتب المهمة", sectionHint: "بدون عنوان",
      how: ["في واتساب، اضغط مطولًا على رسالة المهام واختر «نسخ».", "ارجع هنا واضغط «الصق من واتساب».", "عدّل ما تريد، ثم أرسلها للفريق."],
      today: "اليوم", tomorrow: "غدًا", yesterday: "أمس", prevDay: "اليوم السابق", nextDay: "اليوم التالي", pickDate: "اختر التاريخ",
      done: "أنجزت المهمة", notDone: "إلغاء الإنجاز", taskOptions: "خيارات المهمة، اسحب لإعادة الترتيب", sectionOptions: "خيارات القسم",
      includeDone: (n) => (n === 1 ? "مهمة منجزة واحدة" : n === 2 ? "مهمتان منجزتان" : n <= 10 ? n + " مهام منجزة" : n + " مهمة منجزة") + "، أظهرها في الرسالة",
      task: "المهمة", important: "مهم جدًا", importantHint: "تظهر قبلها VERY IMPORTANT", moveTo: "انقل إلى", up: "حرّك لأعلى", down: "حرّك لأسفل", del: "احذف المهمة",
      section: "القسم", numbering: "الترقيم", none: "بدون", delSection: "احذف القسم ومهامه",
      theme: "المظهر", auto: "تلقائي", light: "فاتح", dark: "داكن", lang: "لغة الواجهة",
      history: "الرسائل السابقة", historyHint: "ارجع لأي رسالة أرسلتها من هنا", historyEmpty: "كل رسالة ترسلها أو تنسخها تُحفظ هنا على هذا الجهاز.",
      install: "أضفه للشاشة الرئيسية", installHint: "يفتح كتطبيق، ويعمل بدون إنترنت",
      installSteps: ["افتح الصفحة في Safari.", "اضغط زر المشاركة في شريط المتصفح.", "اختر «إضافة إلى الشاشة الرئيسية» ثم «إضافة»."],
      clear: "ابدأ قائمة فارغة",
      editRaw: "عدّل النص يدويًا", saveRaw: "احفظ النص",
      pasteHere: "اضغط مطولًا داخل المربع واختر «لصق».", pasteOdd: "النص المنسوخ لا يشبه قائمة مهام. راجعه، ثم حوّله إلى قائمة إن أردت.", pasteUse: "حوّله إلى قائمة",
      loaded: (n) => "وُضعت القائمة الجديدة، المهام: " + n, oldDone: (n) => "لم تُضف المهام المنجزة سابقًا، عددها " + n, bringBack: "أضفها",
      deleted: "حُذفت المهمة", sectionDeleted: "حُذف القسم", cleared: "القائمة فارغة الآن", moved: (s) => "نُقلت إلى " + s, restored: "رجعت الرسالة السابقة",
      copied: "نُسخت الرسالة", copyFailed: "تعذّر النسخ. افتح المعاينة وانسخ النص منها.", sentCopy: "نُسخت الرسالة أيضًا، إن احتجت للصقها",
      nothing: "أضف مهمة واحدة على الأقل أولًا", newDay: "صار التاريخ اليوم، وأُزيلت المهام المنجزة المرسلة", newDayDate: "صار تاريخ القائمة اليوم",
    },
    en: {
      title: "Team tasks", undo: "Undo", menu: "Menu", close: "Close",
      paste: "Paste from WhatsApp", pasteNew: "Paste a new list",
      preview: "Preview", copy: "Copy", share: "Share", send: "Send to WhatsApp",
      addTask: "Add task", addSection: "Add section", newSection: "New section", taskHint: "Write the task", sectionHint: "No title",
      how: ["In WhatsApp, press and hold the task message and choose Copy.", "Come back here and tap Paste from WhatsApp.", "Make your changes, then send it to the team."],
      today: "Today", tomorrow: "Tomorrow", yesterday: "Yesterday", prevDay: "Previous day", nextDay: "Next day", pickDate: "Choose the date",
      done: "Mark as done", notDone: "Mark as not done", taskOptions: "Task options, drag to reorder", sectionOptions: "Section options",
      includeDone: (n) => (n === 1 ? "1 done task" : n + " done tasks") + ", show in the message",
      task: "Task", important: "Very important", importantHint: "Adds VERY IMPORTANT before it", moveTo: "Move to", up: "Move up", down: "Move down", del: "Delete task",
      section: "Section", numbering: "Numbering", none: "None", delSection: "Delete section and its tasks",
      theme: "Appearance", auto: "Auto", light: "Light", dark: "Dark", lang: "Interface language",
      history: "Previous messages", historyHint: "Go back to any message you sent from here", historyEmpty: "Every message you send or copy is kept here, on this device.",
      install: "Add to Home Screen", installHint: "Opens like an app and works offline",
      installSteps: ["Open this page in Safari.", "Tap the Share button in the browser bar.", "Choose Add to Home Screen, then Add."],
      clear: "Start an empty list",
      editRaw: "Edit the text by hand", saveRaw: "Save text",
      pasteHere: "Press and hold inside the box and choose Paste.", pasteOdd: "The copied text does not look like a task list. Check it, then turn it into a list if you want.", pasteUse: "Turn into a list",
      loaded: (n) => "New list loaded, tasks: " + n, oldDone: (n) => "Tasks already done were left out: " + n, bringBack: "Add them",
      deleted: "Task deleted", sectionDeleted: "Section deleted", cleared: "The list is empty now", moved: (s) => "Moved to " + s, restored: "Previous message restored",
      copied: "Message copied", copyFailed: "Could not copy. Open the preview and copy the text there.", sentCopy: "The message is copied too, in case you need to paste it",
      nothing: "Add at least one task first", newDay: "Date set to today, and sent done tasks removed", newDayDate: "The list date is now today",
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
  const newItem = (text, extra) => ({ id: uid(), text: text || "", important: false, done: false, ...extra });
  const blank = () => ({ date: today(), dateSetOn: today(), intro: "", includeDone: false, sentOn: null, sections: [newSection("To Do", "numbers"), newSection(HOLD, "stars")] });

  function normalise(raw) {
    const s = { ...blank(), ...raw };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.date)) s.date = today();
    s.sections = (Array.isArray(raw.sections) ? raw.sections : []).map((sec) => ({
      ...newSection(String(sec.title || ""), sec.style || "numbers"), ...sec,
      id: sec.id || uid(),
      items: (Array.isArray(sec.items) ? sec.items : []).map((i) => ({ ...newItem(String(i.text || "")), ...i, id: i.id || uid() })),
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
  const save = () => store.set(KEY, JSON.stringify(state));
  function remember(snapshot) {
    const s = snapshot || JSON.stringify(state);
    if (undoStack[undoStack.length - 1] !== s) undoStack.push(s);
    if (undoStack.length > 60) undoStack.shift();
    $("undoBtn").disabled = false;
  }
  /** Every structural edit goes through here: undoable, saved, redrawn. */
  function change(edit, focus) {
    remember();
    edit();
    save();
    render(focus);
  }
  function undo() {
    if (!undoStack.length) return;
    state = JSON.parse(undoStack.pop());
    hideToast();
    save();
    render();
  }

  const message = () => Message.build(state);
  const allItems = () => state.sections.flatMap((s) => s.items);
  const hasTasks = () => allItems().some((i) => i.text.trim());
  const canSend = () => allItems().some((i) => i.text.trim() && (!i.done || state.includeDone));
  function locate(id) {
    for (const section of state.sections) {
      const index = section.items.findIndex((i) => i.id === id);
      if (index >= 0) return { section, index, item: section.items[index] };
    }
    return null;
  }

  // ---------- drawing ----------
  function render(focus) {
    const active = focus || (document.activeElement && document.activeElement.dataset.item && { id: document.activeElement.dataset.item, at: document.activeElement.selectionStart });
    const filled = hasTasks();

    // The slip follows the direction of the message, not of the interface.
    const text = state.sections.map((s) => s.title + s.items.map((i) => i.text).join("")).join("");
    const arabic = (text.match(/[\u0600-\u06FF]/g) || []).length;
    const latin = (text.match(/[A-Za-z]/g) || []).length;
    const receipt = $("receipt");
    receipt.dir = filled ? (arabic > latin ? "rtl" : "ltr") : document.documentElement.dir;

    const parts = [drawDate()];
    if (!filled) parts.push(h("ol.how", {}, ...t("how").map((s) => h("li", {}, s))));
    if (state.intro) parts.push(drawIntro());
    state.sections.forEach((s) => parts.push(drawSection(s)));
    const done = allItems().filter((i) => i.done).length;
    if (done) {
      parts.push(h("label.done-row", { dir: document.documentElement.dir },
        h("span", {}, t("includeDone", done)),
        h("input.switch", { type: "checkbox", checked: state.includeDone, onchange: () => change(() => { state.includeDone = !state.includeDone; }) })));
    }
    receipt.replaceChildren(...parts);
    receipt.querySelectorAll("textarea").forEach(grow);

    const paste = $("pasteBtn");
    paste.classList.toggle("quiet", filled);
    paste.lastElementChild.textContent = filled ? t("pasteNew") : t("paste");
    $("undoBtn").disabled = !undoStack.length;
    refresh();

    if (active && active.id) {
      const box = receipt.querySelector('textarea[data-item="' + active.id + '"]');
      if (box) {
        box.focus({ preventScroll: !focus });
        const at = active.at == null ? box.value.length : active.at;
        box.setSelectionRange(at, at);
      }
    }
  }

  /** The parts that follow every keystroke. */
  function refresh() {
    const text = message();
    $("live").replaceChildren(bubble(text));
    $("sendBtn").href = "https://wa.me/?text=" + encodeURIComponent(text);
  }

  function drawDate() {
    const day = h("div.day", {});
    const rel = h("div.rel", { dir: "auto" });
    const paint = () => {
      const gap = Math.round((toDate(state.date) - toDate(today())) / 864e5);
      const near = { "-1": "yesterday", 0: "today", 1: "tomorrow" }[gap];
      const weekday = toDate(state.date).toLocaleDateString(lang === "ar" ? "ar" : "en", { weekday: "long" });
      day.textContent = Message.formatDate(state.date);
      rel.textContent = weekday + (near ? (lang === "ar" ? "، " : ", ") + t(near) : "");
      rel.classList.toggle("off", gap < 0);
    };
    const step = (days) => change(() => { state.date = shift(state.date, days); state.dateSetOn = today(); });
    // iOS reports every change while its picker is open; a redraw here would close it.
    let before = null;
    const input = h("input", {
      type: "date", value: state.date, "aria-label": t("pickDate"),
      onfocus: () => { before = JSON.stringify(state); },
      onchange: () => {
        if (!input.value || input.value === state.date) return;
        if (before) { remember(before); before = null; }
        state.date = input.value;
        state.dateSetOn = today();
        save();
        paint();
        refresh();
      },
      onclick: () => { try { input.showPicker(); } catch (err) { /* opens by itself */ } },
    });
    paint();
    return h("div.date", {},
      h("button.step", { "aria-label": t("prevDay"), onclick: () => step(-1) }, icon("left")),
      h("div.pick", {}, day, rel, input),
      h("button.step", { "aria-label": t("nextDay"), onclick: () => step(1) }, icon("right")));
  }

  function grow(box) {
    box.style.height = "0";
    box.style.height = box.scrollHeight + "px";
  }
  /** Typing in one field is one undo step. */
  function bindText(box, apply) {
    let before = null;
    box.addEventListener("focus", () => { before = JSON.stringify(state); });
    box.addEventListener("input", () => {
      if (before) { remember(before); before = null; }
      apply(box.value);
      save();
      refresh();
    });
  }

  function drawIntro() {
    const box = h("textarea", { rows: 1, value: state.intro, dir: "auto" });
    bindText(box, (v) => { state.intro = v; grow(box); });
    return h("div.intro", {}, box);
  }

  function drawSection(section) {
    const title = h("input", { type: "text", value: section.title, placeholder: t("sectionHint"), dir: "auto", "aria-label": t("section"), enterKeyHint: "done", autocomplete: "off" });
    title.dataset.section = section.id;
    title.onkeydown = (e) => { if (e.key === "Enter") title.blur(); };
    bindText(title, (v) => { section.title = v; });

    let n = 0;
    const list = h("ul.list", {}, ...section.items.map((item) => drawTask(section, item, item.done ? 0 : n++)));
    list.dataset.list = section.id;
    const count = section.items.filter((i) => !i.done && i.text.trim()).length;

    return h("section.section", {},
      h("div.section-head", {}, title,
        count > 1 && h("span.count", {}, String(count)),
        h("button.icon-btn", { "aria-label": t("sectionOptions") + ": " + section.title, onclick: () => sectionSheet(section.id) }, icon("more"))),
      list,
      h("button.add-task", { onclick: () => addTask(section.id) }, icon("plus"), h("span", {}, t("addTask"))));
  }

  function drawTask(section, item, index) {
    const label = { numbers: String(index + 1), letters: Message.letter(index), stars: "•", none: "" }[section.style];
    const box = h("textarea", { rows: 1, value: item.text, placeholder: t("taskHint"), "aria-label": t("task"), enterKeyHint: "enter", autocapitalize: "sentences" });
    if (item.text) box.dir = "auto";
    box.dataset.item = item.id;
    bindText(box, (v) => { item.text = v; box.dir = v ? "auto" : ""; grow(box); });
    box.addEventListener("keydown", (e) => taskKeys(e, section, item, box));
    box.addEventListener("paste", (e) => pasteIntoTask(e, section, item, box));

    const grip = h("button.grip", { "aria-label": t("taskOptions"), onclick: () => taskSheet(item.id) }, icon("grip"));
    const row = h("li.task" + (item.done ? ".done" : ""), {},
      h("button.mark", {
        "aria-label": item.done ? t("notDone") : t("done"), "aria-pressed": String(item.done),
        onclick: () => change(() => { item.done = !item.done; item.doneOn = item.done ? today() : null; }),
      }, h("span", {}, item.done ? icon("check") : label)),
      h("div.body", { onclick: (e) => { if (e.target !== box) box.focus(); } },
        item.important && h("span.tag", {}, "VERY IMPORTANT"), box),
      grip);
    row.dataset.row = item.id;
    makeDraggable(grip, row);
    return row;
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
  const dropEmpty = () => state.sections.forEach((s) => { s.items = s.items.filter((i) => i.text.trim()); });

  function addTask(sectionId) {
    const item = newItem();
    change(() => { dropEmpty(); state.sections.find((s) => s.id === sectionId).items.push(item); }, { id: item.id });
  }

  function taskKeys(e, section, item, box) {
    if (e.isComposing) return;
    const index = section.items.indexOf(item);
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!box.value.trim()) { box.blur(); return; }
      const next = newItem(box.value.slice(box.selectionEnd).trim());
      const head = box.value.slice(0, box.selectionStart).trim();
      change(() => {
        if (head) { item.text = head; section.items.splice(index + 1, 0, next); }
        else section.items.splice(index, 0, newItem()); // caret at the start: open a line above
      }, head ? { id: next.id, at: 0 } : { id: section.items[index].id, at: 0 });
    } else if (e.key === "Backspace" && !box.value) {
      e.preventDefault();
      const prev = section.items[index - 1];
      change(() => { section.items.splice(index, 1); }, prev && { id: prev.id });
    }
  }

  /** Several copied lines pasted into a task become several tasks. */
  function pasteIntoTask(e, section, item, box) {
    const text = e.clipboardData && e.clipboardData.getData("text/plain");
    if (!text || !/\n/.test(text.trim())) return;
    e.preventDefault();
    const parsed = Message.parse(text);
    if (parsed.date) { importText(text); return; } // a whole message
    const items = parsed.sections.flatMap((s) => s.items).map((i) => newItem(i.text, { important: i.important }));
    if (parsed.intro) items.unshift(newItem(parsed.intro));
    if (!items.length) return;
    change(() => {
      const index = section.items.indexOf(item);
      section.items.splice(box.value.trim() ? index + 1 : index, box.value.trim() ? 0 : 1, ...items);
    }, { id: items[items.length - 1].id });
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
        if (document.activeElement) document.activeElement.blur();
        const box = row.getBoundingClientRect();
        const ghost = row.cloneNode(true);
        ghost.classList.add("lifted");
        ghost.dir = $("receipt").dir;
        ghost.querySelector("textarea").value = row.querySelector("textarea").value;
        Object.assign(ghost.style, { left: box.left + "px", top: box.top + "px", width: box.width + "px" });
        const slot = h("li.slot", {});
        slot.style.height = Math.min(box.height, 90) + "px";
        document.body.append(ghost);
        row.after(slot);
        row.classList.add("dragging");
        drag = { ghost, slot, offset: startY - box.top };
        frame = requestAnimationFrame(scroll);
      };
      const place = () => {
        drag.ghost.style.top = y - drag.offset + "px";
        const lists = [...document.querySelectorAll("#receipt .list")];
        const list = lists.find((l) => y < l.closest(".section").getBoundingClientRect().bottom) || lists[lists.length - 1];
        const before = [...list.children].find((r) => {
          if (r === row || r === drag.slot) return false;
          const b = r.getBoundingClientRect();
          return y < b.top + b.height / 2;
        });
        if (before ? drag.slot.nextElementSibling !== before : list.lastElementChild !== drag.slot) list.insertBefore(drag.slot, before || null);
      };
      const scroll = () => {
        const edge = 110;
        const speed = y < edge ? y - edge : y > innerHeight - edge - 60 ? y - (innerHeight - edge - 60) : 0;
        if (speed) { scrollBy(0, speed / 8); place(); }
        frame = requestAnimationFrame(scroll);
      };
      const move = (e) => {
        if (e.pointerId !== down.pointerId) return;
        y = e.clientY;
        if (!drag && Math.abs(y - startY) > 6) lift();
        if (drag) { e.preventDefault(); place(); }
      };
      const end = (e) => {
        if (e.pointerId !== down.pointerId) return;
        grip.removeEventListener("pointermove", move);
        grip.removeEventListener("pointerup", end);
        grip.removeEventListener("pointercancel", end);
        if (!drag) return;
        cancelAnimationFrame(frame);
        // The click that follows a drag must not open the task menu.
        const swallow = (c) => { c.stopPropagation(); c.preventDefault(); };
        addEventListener("click", swallow, { capture: true, once: true });
        setTimeout(() => removeEventListener("click", swallow, true), 60);

        const target = drag.slot.parentElement.dataset.list;
        const index = [...drag.slot.parentElement.children].filter((r) => r !== row).indexOf(drag.slot);
        const from = locate(row.dataset.row);
        drag.ghost.remove();
        if (e.type === "pointercancel" || (from.section.id === target && from.index === index)) { render(); return; }
        change(() => {
          from.section.items.splice(from.index, 1);
          state.sections.find((s) => s.id === target).items.splice(index, 0, from.item);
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

  const rowButton = (name, text, onclick, small, extra) =>
    h("button.row" + ((extra && extra.danger) ? ".danger" : ""), { onclick, disabled: !!(extra && extra.disabled) }, icon(name), h("span", {}, text, small && h("small", {}, small)));
  const choice = (options, current, pick) =>
    h("div.chips.even", {}, ...options.map(([value, label]) => h("button.chip", { "aria-pressed": String(value === current), onclick: () => pick(value) }, label)));

  function taskSheet(id) {
    const at = locate(id);
    if (!at) return;
    const { section, index, item } = at;
    const act = (edit, note) => { closeSheet(); change(edit); if (note) undoToast(note); };
    const others = state.sections.filter((s) => s !== section).map((s) => ({ title: s.title || t("sectionHint"), get: () => s }));
    if (!state.sections.some((s) => s.title.trim().toLowerCase() === HOLD.toLowerCase())) {
      others.push({ title: HOLD, get: () => { const s = newSection(HOLD, "stars"); state.sections.push(s); return s; } });
    }
    openSheet(t("task"),
      item.text && h("p.quote", { dir: "auto" }, item.text),
      h("label.row", {}, icon("flag"), h("span", {}, t("important"), h("small", {}, t("importantHint"))),
        h("input.switch", { type: "checkbox", checked: item.important, onchange: () => change(() => { item.important = !item.important; }) })),
      others.length > 0 && h("div.label", {}, t("moveTo")),
      others.length > 0 && h("div.chips", {}, ...others.map((o) => h("button.chip", {
        onclick: () => act(() => { section.items.splice(index, 1); o.get().items.push(item); }, t("moved", o.title)),
      }, o.title))),
      h("div.label", {}),
      rowButton("up", t("up"), () => act(() => { section.items.splice(index - 1, 0, section.items.splice(index, 1)[0]); }), null, { disabled: index === 0 }),
      rowButton("down", t("down"), () => act(() => { section.items.splice(index + 1, 0, section.items.splice(index, 1)[0]); }), null, { disabled: index === section.items.length - 1 }),
      rowButton("trash", t("del"), () => act(() => { section.items.splice(index, 1); }, t("deleted")), null, { danger: true }));
  }

  function sectionSheet(id) {
    const index = state.sections.findIndex((s) => s.id === id);
    const section = state.sections[index];
    const act = (edit, note) => { closeSheet(); change(edit); if (note) undoToast(note); };
    const swap = (to) => act(() => { state.sections.splice(to, 0, state.sections.splice(index, 1)[0]); });
    openSheet(section.title || t("section"),
      h("div.label", {}, t("numbering")),
      choice([["numbers", "1 2 3"], ["letters", "A B C"], ["stars", "• • •"], ["none", t("none")]], section.style,
        (style) => act(() => { section.style = style; section.gap = style === "letters"; })),
      h("div.label", {}),
      rowButton("up", t("up"), () => swap(index - 1), null, { disabled: index === 0 }),
      rowButton("down", t("down"), () => swap(index + 1), null, { disabled: index === state.sections.length - 1 }),
      rowButton("trash", t("delSection"), () => act(() => { state.sections.splice(index, 1); }, t("sectionDeleted")), null, { danger: true, disabled: state.sections.length === 1 }));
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
  /** Hand-edited text becomes the list again, keeping what the text cannot show. */
  function applyRaw(text) {
    const parsed = Message.parse(text);
    const doneShown = state.includeDone;
    const next = parsed.sections.filter((s) => !(doneShown && s.done)).map(fromParsed);
    const doneTexts = new Set(parsed.sections.filter((s) => s.done).flatMap((s) => s.items.map((i) => i.text.trim())));
    state.sections.forEach((old) => {
      const same = next.find((s) => s.title.trim() === old.title.trim());
      const done = old.items.filter((i) => i.done && (!doneShown || doneTexts.has(i.text.trim())));
      if (same) same.items.push(...done);
      else if (done.length || !old.items.length) next.push({ ...old, items: done });
    });
    if (parsed.date) { state.date = parsed.date; state.dateSetOn = today(); }
    state.intro = parsed.intro;
    state.sections = next.length ? next : blank().sections;
  }

  function menuSheet() {
    const theme = store.get(THEME_KEY);
    const standalone = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
    openSheet(t("menu"),
      rowButton("clock", t("history"), historySheet, t("historyHint")),
      !standalone && rowButton("phone", t("install"), installSheet, t("installHint")),
      rowButton("trash", t("clear"), () => {
        closeSheet();
        change(() => { state = { ...blank(), includeDone: state.includeDone }; });
        undoToast(t("cleared"));
      }, null, { danger: true, disabled: !hasTasks() }),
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
    state.sentOn = today();
    save();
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
    const old = parsed.sections.filter((s) => s.done).flatMap((s) => s.items);
    const sections = parsed.sections.filter((s) => !s.done).map(fromParsed);
    if (!sections.length && !old.length) return false;
    if (!sections.length) sections.push(newSection("To Do", "numbers"));
    change(() => {
      // Yesterday's list becomes today's; a date that is still ahead is kept.
      const date = parsed.date && parsed.date > today() ? parsed.date : today();
      state = { ...blank(), includeDone: state.includeDone, date, intro: parsed.intro, sections };
    });
    scrollTo(0, 0);
    if (old.length) {
      toast(t("oldDone", old.length), t("bringBack"), () => change(() => {
        state.sections[0].items.push(...old.map((i) => newItem(i.text, { important: i.important, done: true, doneOn: today() })));
        state.includeDone = true;
      }));
    } else undoToast(note || t("loaded", sections.reduce((n, s) => n + s.items.length, 0)));
    return true;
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
    if (canSend()) return true;
    toast(t("nothing"));
    return false;
  }

  // A real link: iOS hands wa.me to the WhatsApp app, which then asks which chat.
  $("sendBtn").addEventListener("click", (e) => {
    if (!ready()) { e.preventDefault(); return; }
    refresh();
    const text = message();
    keepInHistory(text);
    copyText(text).then((ok) => { if (ok) toast(t("sentCopy")); });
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
    [["previewBtn", "preview"], ["copyBtn", "copy"], ["shareBtn", "share"], ["sendBtn", "send"], ["addSectionBtn", "addSection"]]
      .forEach(([id, key]) => { $(id).lastElementChild.textContent = t(key); });
    $("undoBtn").setAttribute("aria-label", t("undo"));
    $("menuBtn").setAttribute("aria-label", t("menu"));
    render();
  }
  /** A new morning: bring the date forward and drop done tasks the team was already told about. */
  function newDay() {
    const now = today();
    if (state.date >= now || state.dateSetOn === now) return;
    const old = (i) => i.done && i.doneOn && i.doneOn < now && state.sentOn && state.sentOn >= i.doneOn;
    const dropped = allItems().some(old);
    change(() => {
      state.date = now;
      state.sections.forEach((s) => { s.items = s.items.filter((i) => !old(i)); });
    });
    if (hasTasks()) undoToast(dropped ? t("newDay") : t("newDayDate"));
  }

  $("undoBtn").onclick = undo;
  $("menuBtn").onclick = menuSheet;
  $("pasteBtn").onclick = pasteFromClipboard;
  $("previewBtn").onclick = previewSheet;
  $("addSectionBtn").onclick = () => {
    const section = newSection(t("newSection"), "numbers");
    change(() => { state.sections.push(section); });
    const input = document.querySelector('input[data-section="' + section.id + '"]');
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
  document.addEventListener("visibilitychange", () => { if (!document.hidden) newDay(); });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
  let width = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth === width) return; // the keyboard only changes the height
    width = innerWidth;
    document.querySelectorAll("#receipt textarea").forEach(grow);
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

  if ("serviceWorker" in navigator && isSecureContext) navigator.serviceWorker.register("sw.js");
})();
