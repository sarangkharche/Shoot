"use client";

import { CircleAlert, MessageCircle, RotateCcw, Square } from "lucide-react";
import { Button } from "../button/button";
import { CopyButton } from "../copy-button/copy-button";
import { EmptyState } from "../empty-state/empty-state";
import styles from "./conversation.module.css";

export type ConversationStatus = "complete" | "streaming" | "stopped" | "error";
export type ConversationMessage = { id: string; content: string; name?: string } & (
  { role: "user"; status?: never; error?: never } |
  { role: "assistant"; status?: ConversationStatus; error?: string }
);

export interface ConversationProps {
  messages: readonly ConversationMessage[];
  label: string;
  onRetry?: (messageId: string) => void;
  className?: string;
}

const statusLabels: Record<ConversationStatus, string> = { complete: "Response complete", streaming: "Responding", stopped: "Response stopped", error: "Response failed" };

/** Plain text messages. Only status transitions are announced, never each streamed token. */
export function Conversation({ messages, label, onRetry, className }: ConversationProps) {
  const latest = messages.findLast(message => message.role === "assistant");
  return <div className={[styles.conversation, className].filter(Boolean).join(" ")}>
    {messages.length ? <ol className={styles.messages} aria-label={label}>
      {messages.map(message => {
        const state = message.role === "assistant" ? message.status ?? "complete" : undefined;
        const failed = state === "error";
        return <li key={message.id} className={styles.message} data-role={message.role} data-status={state}>
          <div className={styles.heading}>
            <span className={styles.name}>{message.name ?? (message.role === "user" ? "You" : "Assistant")}</span>
            {message.role === "assistant" && message.content && state !== "streaming" ? <CopyButton value={message.content} label="Copy response" iconOnly variant="plain" /> : null}
          </div>
          {message.content ? <div className={styles.content}>{message.content}</div> : null}
          {state && state !== "complete" ? <div className={styles.feedback} data-error={failed || undefined}>
            <span className={styles.state}>{failed ? <CircleAlert size={16} strokeWidth={1.5} aria-hidden="true" /> : state === "stopped" ? <Square size={16} strokeWidth={1.5} aria-hidden="true" /> : <MessageCircle size={16} strokeWidth={1.5} aria-hidden="true" />}{statusLabels[state]}</span>
            {failed ? <p className={styles.error}>{message.error ?? "The response couldn't finish. Try again."}</p> : null}
            {failed && onRetry ? <Button type="button" size="sm" variant="secondary" onClick={() => onRetry(message.id)}><RotateCcw size={16} strokeWidth={1.5} aria-hidden="true" />Try again</Button> : null}
          </div> : null}
        </li>;
      })}
    </ol> : <EmptyState label={label} title="No messages yet" description="Messages will appear here when the conversation starts." icon={<MessageCircle size={24} strokeWidth={1.5} />} />}
    <span className={styles.srOnly} role="status" aria-atomic="true">{latest ? statusLabels[latest.status ?? "complete"] : ""}</span>
  </div>;
}

export default Conversation;
