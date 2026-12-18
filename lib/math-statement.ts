export type StatementPart =
  | { type: "text"; value: string }
  | { type: "math"; value: string; display: boolean };

export function parseMathStatement(text: string): StatementPart[] {
  return text.split(/(\$\$[\s\S]+?\$\$|\$(?!\$)[^$\n]+?\$)/g).map((part) => {
    const display = /^\$\$[\s\S]+?\$\$$/.test(part);
    const inline = !display && /^\$(?!\$)[^$\n]+?\$$/.test(part);
    return display || inline
      ? { type: "math", value: part.slice(display ? 2 : 1, display ? -2 : -1), display }
      : { type: "text", value: part };
  });
}
