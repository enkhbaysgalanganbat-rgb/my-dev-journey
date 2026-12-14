/*
 * Жижиг syntax highlighter. innerHTML ашиглахгүй:
 * кодыг token болгон хувааж, span-уудыг createElement-ээр үүсгэнэ.
 */
const TOKEN_RE =
  /(\/\/.*$|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|#.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b(const|let|var|function|return|if|else|await|async|new|for|of|try|catch|throw|true|false|null|import|from|export)\b|(\b\d+(?:\.\d+)?\b)|(<\/?[A-Za-z][\w-]*)/gm;

const TOKEN_CLASSES = ["tok-comment", "tok-string", "tok-keyword", "tok-number", "tok-tag"];

function highlightInto(codeEl, source) {
  codeEl.replaceChildren();
  let last = 0;
  let match;
  TOKEN_RE.lastIndex = 0;

  while ((match = TOKEN_RE.exec(source)) !== null) {
    if (match.index > last) {
      codeEl.append(document.createTextNode(source.slice(last, match.index)));
    }
    const groupIndex = match.slice(1).findIndex((g) => g !== undefined);
    const span = document.createElement("span");
    span.className = TOKEN_CLASSES[groupIndex];
    span.textContent = match[0];
    codeEl.append(span);
    last = match.index + match[0].length;
    if (match[0].length === 0) TOKEN_RE.lastIndex++;
  }
  if (last < source.length) {
    codeEl.append(document.createTextNode(source.slice(last)));
  }
}

// HTML-д бичсэн <code data-highlight> блокуудыг өнгөтэй болгох
document.querySelectorAll("code[data-highlight]").forEach((el) => {
  highlightInto(el, el.textContent);
});
