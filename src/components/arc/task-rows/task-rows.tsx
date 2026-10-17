"use client";

import { useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Check, ChevronDown, Circle, CircleAlert, LoaderCircle } from "lucide-react";
import { Badge } from "../badge/badge";
import type { BadgeTone } from "../badge/badge";
import styles from "./task-rows.module.css";

export type TaskStatus = "pending" | "running" | "completed" | "failed";

export interface TaskRow {
  id: string;
  label: string;
  status: TaskStatus;
  meta?: string;
  details?: ReactNode;
  action?: ReactNode;
}

export interface TaskRowsProps {
  rows: TaskRow[];
  label: string;
  className?: string;
}

const statuses = {
  pending: { label: "Not started", tone: "neutral", icon: Circle },
  running: { label: "In progress", tone: "info", icon: LoaderCircle },
  completed: { label: "Done", tone: "success", icon: Check },
  failed: { label: "Failed", tone: "danger", icon: CircleAlert },
} satisfies Record<TaskStatus, { label: string; tone: BadgeTone; icon: typeof Circle }>;

function TaskRowItem({ row }: { row: TaskRow }) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const details = useRef<HTMLDivElement>(null);
  const hasDetails = row.details != null;
  const status = statuses[row.status];
  const Icon = status.icon;
  const labelContent = <>
    <Icon size={16} strokeWidth={1.5} className={styles.icon} aria-hidden="true" />
    <span className={styles.copy}>
      <span className={styles.label}>{row.label}</span>
      {row.meta ? <span className={styles.meta}>{row.meta}</span> : null}
    </span>
  </>;

  function toggleDetails() {
    if (expanded && details.current?.contains(document.activeElement)) trigger.current?.focus();
    setExpanded(current => !current);
  }

  return <li className={styles.row} data-status={row.status} data-done={row.status === "completed" ? "true" : undefined}>
    <div className={styles.rowMain}>
      {hasDetails ? <button
        ref={trigger}
        id={`${id}-trigger`}
        type="button"
        className={`${styles.labelGroup} ${styles.disclosure}`}
        aria-expanded={expanded}
        aria-controls={`${id}-details`}
        onClick={toggleDetails}
      >
        {labelContent}
        <ChevronDown size={16} strokeWidth={1.5} className={styles.chevron} aria-hidden="true" />
      </button> : <div className={styles.labelGroup}>{labelContent}</div>}
      <div className={styles.trailing}>
        <Badge size="sm" tone={status.tone} className={styles.status} role="status" aria-atomic="true">{status.label}</Badge>
        <div className={styles.action}>{row.action}</div>
      </div>
    </div>
    {hasDetails ? <div
      ref={details}
      id={`${id}-details`}
      role="region"
      aria-labelledby={`${id}-trigger`}
      className={styles.details}
      hidden={!expanded}
    >{row.details}</div> : null}
  </li>;
}

export function TaskRows({ rows, label, className }: TaskRowsProps) {
  return <ul className={[styles.taskRows, className].filter(Boolean).join(" ")} aria-label={label}>
    {rows.map(row => <TaskRowItem key={row.id} row={row} />)}
  </ul>;
}

export default TaskRows;
