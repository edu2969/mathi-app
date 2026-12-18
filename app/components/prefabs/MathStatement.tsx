import katex from "katex";
import { parseMathStatement } from "../../../lib/math-statement";

/**
 * Renders plain text mixed with $inline$ and $$display$$ LaTeX.
 * Unmatched delimiters remain visible as text.
 */
export default function MathStatement({ text }: { text: string }) {
  return (
    <div className="math-statement">
      {parseMathStatement(text).map((part, index) => {
        if (part.type === "text") {
          return <span key={index}>{part.value}</span>;
        }

        const html = katex.renderToString(part.value, {
          displayMode: part.display,
          throwOnError: false,
          trust: false,
        });
        return (
          <span
            key={index}
            className={part.display ? "math-statement-display" : "math-statement-inline"}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </div>
  );
}
