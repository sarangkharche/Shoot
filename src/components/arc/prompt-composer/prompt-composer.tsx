"use client";

import { useLayoutEffect, useRef } from "react";
import type { KeyboardEvent } from "react";
import { ArrowUp, Paperclip, Square, X } from "lucide-react";
import { Button } from "../button/button";
import { Textarea } from "../textarea/textarea";
import styles from "./prompt-composer.module.css";

export interface PromptSubmission {
  text: string;
  attachments: readonly File[];
}

export interface PromptComposerProps {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: (submission: PromptSubmission) => void;
  label: string;
  placeholder?: string;
  disabled?: boolean;
  busy?: boolean;
  onStop?: () => void;
  attachments?: readonly File[];
  onAttachmentsChange?: (files: File[]) => void;
  error?: string;
  className?: string;
}

/** Drafts, request state and local files stay with the caller. */
export function PromptComposer({ value, onValueChange, onSubmit, label, placeholder = "Write a message…", disabled = false, busy = false, onStop, attachments = [], onAttachmentsChange, error, className }: PromptComposerProps) {
  const textarea = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const locked = disabled || busy;
  const canSubmit = !locked && value.trim().length > 0;

  useLayoutEffect(() => {
    const element = textarea.current;
    if (!element) return;
    const resize = () => {
      element.style.height = "auto";
      element.style.height = `${Math.min(element.scrollHeight, parseFloat(getComputedStyle(element).maxHeight))}px`;
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, [value]);

  function submit() {
    if (canSubmit) onSubmit({ text: value, attachments });
  }

  function keyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
    event.preventDefault();
    submit();
  }

  return <form className={[styles.composer, className].filter(Boolean).join(" ")} aria-label={label} onSubmit={event => { event.preventDefault(); submit(); }}>
    <Textarea ref={textarea} label={label} value={value} onChange={event => { if (!locked) onValueChange(event.target.value); }} onKeyDown={keyDown} disabled={disabled} readOnly={busy} placeholder={placeholder} error={error} className={styles.input} description="Enter to send. Shift + Enter for a new line." />
    {attachments.length ? <ul className={styles.files} aria-label="Attached files">
      {attachments.map((file, index) => <li key={`${index}:${file.name}:${file.lastModified}`} className={styles.file}>
        <Paperclip size={16} strokeWidth={1.5} aria-hidden="true" />
        <span className={styles.filename}>{file.name}</span>
        {onAttachmentsChange ? <Button type="button" size="sm" variant="ghost" disabled={locked} aria-label={`Remove ${file.name}`} onClick={() => onAttachmentsChange(attachments.filter((_, fileIndex) => fileIndex !== index))}><X size={16} strokeWidth={1.5} aria-hidden="true" /></Button> : null}
      </li>)}
    </ul> : null}
    <div className={styles.actions}>
      {onAttachmentsChange ? <>
        <input ref={picker} type="file" multiple hidden disabled={locked} aria-label="Choose attachments" onChange={event => {
          if (!locked && event.target.files?.length) onAttachmentsChange([...attachments, ...Array.from(event.target.files)]);
          event.target.value = "";
        }} />
        <Button type="button" size="sm" variant="ghost" disabled={locked} onClick={() => picker.current?.click()}><Paperclip size={16} strokeWidth={1.5} aria-hidden="true" />Attach files</Button>
      </> : null}
      <span className={styles.status} role="status">{busy ? "Response in progress" : ""}</span>
      {busy ? <Button type="button" size="sm" variant="secondary" disabled={disabled || !onStop} onClick={event => { event.preventDefault(); onStop?.(); }}><Square size={16} strokeWidth={1.5} aria-hidden="true" />{onStop ? "Stop" : "Responding"}</Button> : <Button type="submit" size="sm" disabled={!canSubmit}><ArrowUp size={16} strokeWidth={1.5} aria-hidden="true" />Send</Button>}
    </div>
  </form>;
}

export default PromptComposer;
