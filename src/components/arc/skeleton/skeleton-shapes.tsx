import type { CSSProperties, ReactNode } from "react";
import styles from "./skeleton-shapes.module.css";

/**
 * Building blocks for a shape-matched skeleton. A skeleton is drawn from the same layout as the content that replaces it,
 * so each block takes the exact box of the thing it stands for: a text line takes the line's height, a chart takes the chart's height.
 * When the content arrives it lands in the same place and nothing moves. See docs/design-spec.md, "Skeletons".
 */

const pulse = (index: number) => ({ "--index": index }) as CSSProperties;

/** A solid box: a chart, an input, an image, a button. Give it the height and width of what it stands for. */
export function SkeletonBlock({ width = "100%", height, radius, index = 0, className, style }: {
  width?: number | string;
  height: number;
  /** Corner radius. Defaults to the control radius. Use 9999 for a circle or pill. */
  radius?: number | string;
  /** Position in the wave. Blocks with a higher index pulse a beat later. */
  index?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return <span aria-hidden="true" className={[styles.block, className].filter(Boolean).join(" ")} style={{ ...pulse(index), width, height, ...(radius === undefined ? null : { borderRadius: radius }), ...style }} />;
}

/**
 * One line of text. The wrapper takes the line's full line-height, so the layout matches the real text exactly,
 * and a shorter bar inside draws the placeholder. Pass the line-height the content uses.
 */
export function SkeletonText({ lineHeight, width = "100%", bar, index = 0, className }: {
  /** The line-height of the text this stands for, in px. */
  lineHeight: number;
  width?: number | string;
  /** Bar thickness in px. Defaults to about 60% of the line. */
  bar?: number;
  index?: number;
  className?: string;
}) {
  return <span aria-hidden="true" className={[styles.line, className].filter(Boolean).join(" ")} style={{ height: lineHeight }}>
    <span className={styles.bar} style={{ ...pulse(index), width, height: bar ?? Math.round(lineHeight * 0.6) }} />
  </span>;
}

/**
 * The accessible wrapper for a whole skeleton. Put the section's real layout classes on it (for example `arcdash-grid`),
 * so the skeleton and the content share one grid. Screen readers hear one "Loading" instead of every block.
 */
export function SkeletonRegion({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return <div role="status" aria-label={label} aria-busy="true" className={className}>{children}</div>;
}
