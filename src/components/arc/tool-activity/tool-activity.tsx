"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "../button/button";
import { TaskRows } from "../task-rows/task-rows";
import type { TaskStatus } from "../task-rows/task-rows";

export interface ToolActivityStep {
  id: string;
  label: string;
  status: TaskStatus;
  summary?: string;
  details?: string;
}

export interface ToolActivityProps {
  steps: readonly ToolActivityStep[];
  label: string;
  onRetry?: (stepId: string) => void;
  className?: string;
}

/** Displays caller supplied progress. It never executes or advances a tool. */
export function ToolActivity({ steps, label, onRetry, className }: ToolActivityProps) {
  return <TaskRows className={className} label={label} rows={steps.map(step => ({
    id: step.id,
    label: step.label,
    status: step.status,
    meta: step.summary,
    details: step.details,
    action: step.status === "failed" && onRetry ? <Button type="button" size="sm" variant="secondary" onClick={() => onRetry(step.id)}><RotateCcw size={16} strokeWidth={1.5} aria-hidden="true" />Retry</Button> : undefined,
  }))} />;
}

export default ToolActivity;
