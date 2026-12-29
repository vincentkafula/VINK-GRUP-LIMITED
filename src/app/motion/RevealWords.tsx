import { Fragment } from "react";

/**
 * A headline whose words rise out of their own line, one after another. The words are real text with real spaces between them, so copying and searching work;
 * give the heading an aria-label with the whole sentence, so a screen reader reads it as one. `from` continues the count from an earlier line.
 */
export function RevealWords({ text, from = 0 }: { text: string; from?: number }) {
  return <>{text.split(" ").map((w, i) => <Fragment key={i}>{i > 0 && " "}<span className="vkm-word"><span style={{ ["--i" as string]: from + i }}>{w}</span></span></Fragment>)}</>;
}

/** A sentence whose words light up one by one as it scrolls up the screen. Where scroll-linked motion is not supported, it is simply shown. */
export function LitWords({ text, from = 0 }: { text: string; from?: number }) {
  return <>{text.split(" ").map((w, i) => <Fragment key={i}>{i > 0 && " "}<span className="vkm-lit" style={{ ["--i" as string]: from + i }}>{w}</span></Fragment>)}</>;
}
