// Tiny Python highlighter: enough for teaching snippets, no dependency.
const KEYWORDS =
  "False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield";
const BUILTINS =
  "print|len|range|open|int|str|float|list|dict|set|tuple|bool|type|isinstance|enumerate|zip|map|filter|sorted|sum|min|max|abs|any|all|super|Exception|ValueError|KeyError|TypeError";

const TOKEN = new RegExp(
  [
    "(?<comment>#[^\\n]*)",
    "(?<string>(?:[rRbBfFuU]{1,2})?(?:\"\"\"[\\s\\S]*?(?:\"\"\"|$)|'''[\\s\\S]*?(?:'''|$)|\"(?:\\\\.|[^\"\\\\\\n])*\"?|'(?:\\\\.|[^'\\\\\\n])*'?))",
    "(?<decorator>@[A-Za-z_][\\w.]*)",
    "(?<defname>(?<=\\b(?:def|class)\\s+)[A-Za-z_]\\w*)",
    `(?<keyword>\\b(?:${KEYWORDS})\\b)`,
    `(?<builtin>\\b(?:${BUILTINS})\\b(?=\\s*\\())`,
    "(?<number>\\b\\d[\\d_]*(?:\\.\\d+)?\\b)",
    "(?<call>\\b[A-Za-z_]\\w*(?=\\s*\\())",
  ].join("|"),
  "g"
);

export function highlightPython(code) {
  const out = [];
  let last = 0;
  let key = 0;
  for (const m of code.matchAll(TOKEN)) {
    if (m.index > last) out.push(code.slice(last, m.index));
    const kind = Object.keys(m.groups).find((k) => m.groups[k] !== undefined);
    out.push(
      <span key={key++} className={`tok-${kind}`}>
        {m[0]}
      </span>
    );
    last = m.index + m[0].length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}
