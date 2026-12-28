/*
 * WhatsApp message <-> list.
 * parse() must never drop a line the user wrote; build() writes the house format.
 * No DOM in here, so it runs in the browser and in `node --test`.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Message = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const SEPARATOR = "_".repeat(27);
  const DONE_TITLE = "Done";

  const DATE_NAMED = /(\d{1,2})\s*[\/\-. ]\s*([A-Za-z]{3,9})\.?\s*[\/\-. ,]\s*(\d{4})/;
  const DATE_NUMERIC = /(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{4})/;
  const KNOWN_TITLE = /^(to[ -]?do|(currently )?doing|in progress|(on )?hold|pending|urgent|done|completed|finished|المهام|مهام( اليوم)?|قيد التنفيذ|معلقة?|المعلقة?|تم|منجزة?|المنجزة|مكتملة?)$/i;
  const DONE_SECTION = /^(done|completed|finished|تم|منجزة?|المنجزة|مكتملة?)$/i;
  // The stars or the colon are required: "Very important customers…" is ordinary text.
  const IMPORTANT = /^(?:\*\s*VERY IMPORTANT\s*:?\s*\*\s*:?|VERY IMPORTANT\s*:)\s*/i;

  const latinDigits = (s) => s.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  const pad = (n) => String(n).padStart(2, "0");

  function toISO(y, m, d) {
    const probe = new Date(y, m - 1, d);
    if (probe.getMonth() !== m - 1 || probe.getDate() !== d) return null;
    return y + "-" + pad(m) + "-" + pad(d);
  }

  function formatDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return pad(d) + "/" + MONTHS[m - 1] + "/" + y;
  }

  function findDate(line) {
    const s = latinDigits(line);
    let m = DATE_NAMED.exec(s);
    if (m) {
      const month = MONTHS.indexOf(m[2].slice(0, 3).toUpperCase()) + 1;
      const iso = month && toISO(+m[3], month, +m[1]);
      if (iso) return { iso, index: m.index, length: m[0].length };
    }
    m = DATE_NUMERIC.exec(s);
    if (m) {
      const iso = toISO(+m[3], +m[2], +m[1]);
      if (iso) return { iso, index: m.index, length: m[0].length };
    }
    return null;
  }

  function clean(raw) {
    return raw
      .replace(/\r\n?/g, "\n")
      // WhatsApp pads copied list markers with word joiners. ZWJ is kept: emoji need it.
      .replace(/[\u2060\u200B\uFEFF]/g, "")
      .replace(/\u00A0/g, " ")
      .split("\n")
      .map((line) => line
        .replace(/^[\u200E\u200F\u202A-\u202E\u2066-\u2069]+|[\u200E\u200F\u202A-\u202E\u2066-\u2069]+$/g, "")
        // "[29/12/2026, 10:03 AM] Name: " / "29/12/2026, 10:03 - Name: "
        .replace(/^\[[^\]\n]*\d{1,2}:\d{2}[^\]\n]*\]\s[^:\n]{1,60}:\s/, "")
        .replace(/^\d{1,2}\/\d{1,2}\/\d{2,4},? \d{1,2}:\d{2}[^-\n]{0,6}- [^:\n]{1,60}: /, "")
        .replace(/\s+$/, ""));
  }

  /** Reads a list marker: { style, text } or null. */
  function readMarker(line) {
    const s = line.trim().replace(/^\*([\d٠-٩]{1,3}[.)]\s+)([^*]+)\*$/, "$1*$2*"); // "*1. bold*"
    let m = /^[\d٠-٩]{1,3}(?:\s?[.)]\s*(?![\d٠-٩])|\s?-\s+)(.*)$/.exec(s);
    if (m) return { style: "numbers", text: m[1] };
    m = /^[A-Za-z][.)]\s+(.*)$/.exec(s) || /^[A-Za-z]\)(.+)$/.exec(s);
    if (m) return { style: "letters", text: m[1] };
    m = /^(?:[*\-–]\s+|[•●▪]\s*)(.*)$/.exec(s) || /^\*([^*]+)$/.exec(s);
    if (m) return { style: "stars", text: m[1] };
    return null;
  }

  const isSeparator = (s) => /^[_\-=—─]{3,}$/.test(s);

  /** Reads a section header: { title, date, colon } or null. */
  function readHeader(line, ctx) {
    const s = line.trim();
    const date = findDate(s);
    const rest = date ? s.slice(0, date.index) + s.slice(date.index + date.length) : s;
    const starred = /^\*\s*[^*\s][^*]*\*[\s:]*$/.test(rest) ||
      (date && /^\*[^*]*\*[\s:]*$/.test(rest));
    const bare = rest.replace(/[*]/g, "").replace(/\(\s*\)/g, "").trim();
    const title = bare.replace(/[\s:\-–،,]+$/, "").trim();
    if (starred) {
      if (readMarker(bare)) return null; // "*1. a bold task*"
    } else {
      if (readMarker(s) || s.includes("*") || title.length > 60) return null;
      const known = KNOWN_TITLE.test(title);
      const endsWithColon = /:$/.test(bare) || /:$/.test(s);
      const plausible = known || (endsWithColon &&
        (date || ctx.afterSeparator || (!ctx.hasStarred && ctx.afterBlank)));
      if (!plausible) return null;
    }
    return { title, date: date && date.iso, colon: /:[\s*]*$/.test(s) };
  }

  function readItem(text) {
    const t = text.trim();
    const m = IMPORTANT.exec(t);
    return { text: m ? t.slice(m[0].length) : t, important: !!m };
  }

  function parse(raw) {
    const lines = clean(raw);
    const hasStarred = lines.some((l) => readHeader(l, { hasStarred: true }) && l.trim().startsWith("*"));
    const intro = [];
    const sections = [];
    let date = null;
    let section = null;
    let blank = true;
    let afterSeparator = false;
    let structured = false;

    const open = (title, colon) => {
      section = { title, items: [], colon, votes: {}, gaps: 0 };
      sections.push(section);
    };

    lines.forEach((line) => {
      const s = line.trim();
      if (!s) { blank = true; return; }
      if (isSeparator(s)) {
        afterSeparator = true; blank = true; structured = true;
        return;
      }

      const header = readHeader(line, { hasStarred, afterSeparator, afterBlank: blank });
      if (header) {
        structured = true;
        if (header.date && !date) date = header.date;
        open(header.title, header.colon);
        afterSeparator = false; blank = true;
        return;
      }

      if (afterSeparator && (section || intro.length)) open("", true);
      afterSeparator = false;

      const marker = readMarker(line);
      if (!section) {
        if (!marker) { intro.push((blank && intro.length ? "\n" : "") + s); blank = false; return; }
        open("To Do", true);
      }

      const last = section.items[section.items.length - 1];
      const listed = Object.keys(section.votes).length > 0;
      if (marker) {
        structured = true;
        const nested = last && /^\s{2,}/.test(line) && listed && !section.votes[marker.style];
        if (nested) {
          last.text += "\n" + s;
        } else {
          if (last && blank) section.gaps++;
          section.votes[marker.style] = (section.votes[marker.style] || 0) + 1;
          section.items.push(readItem(marker.text));
        }
      } else if (last && listed) {
        last.text += (blank ? "\n\n" : "\n") + s; // wrapped line of the task above
      } else {
        if (last && blank) section.gaps++;
        section.items.push(readItem(s));
      }
      blank = false;
    });

    // Nothing looked like a list: every line is a task.
    if (!structured && intro.length) {
      open("To Do", true);
      intro.splice(0).forEach((l) => section.items.push(readItem(l)));
      section.votes.numbers = 1;
    }

    return {
      structured,
      date,
      intro: intro.join("\n"),
      sections: sections.map((s) => {
        const style = Object.keys(s.votes).sort((a, b) => s.votes[b] - s.votes[a])[0] ||
          (s.items.length ? "none" : "numbers");
        const done = DONE_SECTION.test(s.title);
        return {
          title: s.title,
          style,
          colon: s.colon,
          gap: s.items.length > 1 ? s.gaps * 2 >= s.items.length - 1 : style === "letters",
          done,
          items: s.items
            .map((i) => (done ? { text: i.text.replace(/^✅\s*/, ""), important: i.important } : i))
            .filter((i) => i.text),
        };
      }),
    };
  }

  function letter(i) {
    let out = "";
    for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
    return out;
  }

  function prefix(style, i) {
    if (style === "numbers") return i + 1 + ". ";
    if (style === "letters") return letter(i) + ") ";
    if (style === "stars") return "* ";
    return "";
  }

  function build(state) {
    const open = (s) => s.items.filter((i) => !i.done && i.text.trim());
    const blocks = [];
    const dated = state.sections.findIndex((s) => s.title.trim());

    state.sections.forEach((s, idx) => {
      const items = open(s);
      if (!items.length && idx !== dated) return;
      const lines = [];
      const title = s.title.trim();
      if (title) {
        const end = s.colon === false ? "*" : ":*";
        lines.push("*" + title + (idx === dated ? ": " + formatDate(state.date) : "") + end);
        lines.push("");
      }
      items.forEach((item, i) => {
        if (i && s.gap) lines.push("");
        lines.push(prefix(s.style, i) + (item.important ? "*VERY IMPORTANT*: " : "") + item.text.trim());
      });
      while (lines[lines.length - 1] === "") lines.pop();
      blocks.push(lines.join("\n"));
    });

    if (state.includeDone) {
      const done = state.sections.flatMap((s) => s.items.filter((i) => i.done && i.text.trim()));
      if (done.length) {
        blocks.push("*" + DONE_TITLE + ":*\n\n" + done.map((i) => "✅ " + i.text.trim()).join("\n"));
      }
    }

    const body = blocks.join("\n\n" + SEPARATOR + "\n");
    const intro = (state.intro || "").trim();
    return intro ? intro + "\n\n" + body : body;
  }

  return { parse, build, formatDate, prefix, letter };
});
