"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { createContext, forwardRef, useCallback, useContext, useLayoutEffect, useRef, useState } from "react";
import type { ComponentPropsWithoutRef, ReactNode, RefObject } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Transition } from "motion/react";
import { X } from "lucide-react";
import { motionTokens } from "../lib/motion-tokens";
import styles from "./dialog.module.css";

/*
 * Modal motion. The aim is a reply the moment the press lands, with enough movement to read as a response and not a flash.
 *  - The panel grows out of the control that was pressed, so the eye follows from the press to the dialog.
 *  - Opacity leads: it is full in 90ms, while the movement runs a decisive 220ms on a curve that starts fast. The dialog is
 *    readable almost at once and the motion finishes underneath it.
 *  - The backdrop only dims. Fading a blurred backdrop re-blurs the whole page every frame, which is what made it blink.
 *  - It leaves faster than it arrived (120ms), quieter, and it never delays the next thing the person does.
 */
const lastPress = { x: 0, y: 0, at: -Infinity };
if (typeof window !== "undefined") window.addEventListener("pointerdown", event => { lastPress.x = event.clientX; lastPress.y = event.clientY; lastPress.at = performance.now(); }, { capture: true, passive: true });

const panelIn: Transition = { opacity: { duration: .09, ease: [.2, 0, 0, 1] }, default: { duration: .22, ease: [...motionTokens.ease.enter] } };
const panelOut: Transition = { duration: .12, ease: [...motionTokens.ease.standard] };
const backdropIn: Transition = { duration: .12, ease: [...motionTokens.ease.standard] };
const backdropOut: Transition = { duration: .1, ease: [...motionTokens.ease.standard] };

/** Mirrors the open state so the content can stay mounted while it animates out, and retarget mid-flight if it is reopened or closed early. */
const OpenContext = createContext<{ open: boolean; opener: RefObject<HTMLElement | null>; trigger: RefObject<HTMLButtonElement | null>; content: RefObject<HTMLDivElement | null> } | null>(null);

export function Dialog({ open: openProp, defaultOpen = false, onOpenChange, ...props }: ComponentPropsWithoutRef<typeof DialogPrimitive.Root>) {
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const open = openProp ?? uncontrolled;
  const opener = useRef<HTMLElement | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const content = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const active = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    // Reopening during the exit keeps focus inside the mounted panel. Retain the original outside target.
    if (active && content.current?.contains(active)) return;
    opener.current = active;
  }, [open]);
  const setOpen = useCallback((next: boolean) => { if (openProp === undefined) setUncontrolled(next); onOpenChange?.(next); }, [openProp, onOpenChange]);
  return <OpenContext.Provider value={{ open, opener, trigger, content }}><DialogPrimitive.Root {...props} open={open} onOpenChange={setOpen}/></OpenContext.Provider>;
}

export const DialogTrigger = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof DialogPrimitive.Trigger>>(function DialogTrigger(props, ref) {
  const dialog = useContext(OpenContext);
  return <DialogPrimitive.Trigger {...props} ref={node => {
    if (dialog) dialog.trigger.current = node;
    if (typeof ref === "function") ref(node); else if (ref) ref.current = node;
  }} />;
});
export const DialogClose = DialogPrimitive.Close;

export interface DialogContentProps extends ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
  title: string;
  description?: string;
  children: ReactNode;
  /** Paint inside this element. A native dialog needs its content inside it, because a body portal would sit behind it. */
  container?: HTMLElement | null;
}

const fade: Transition = { duration: motionTokens.duration.instant };

/** An unusually long summary scrolls independently so it cannot consume the action area. */
function DialogHeading({ title, description }: Pick<DialogContentProps, "title" | "description">) {
  const copy = useRef<HTMLDivElement>(null);
  const [scrolling, setScrolling] = useState(false);
  useLayoutEffect(() => {
    const element = copy.current;
    if (!element) return;
    const measure = () => setScrolling(element.scrollHeight > element.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [title, description]);
  return <div ref={copy} className={styles.headerCopy} tabIndex={scrolling ? 0 : undefined} role={scrolling ? "group" : undefined} aria-label={scrolling ? "Dialog details" : undefined}>
    <DialogPrimitive.Title className={styles.title}>{title}</DialogPrimitive.Title>
    {description ? <DialogPrimitive.Description className={styles.description}>{description}</DialogPrimitive.Description> : null}
  </div>;
}

export function DialogContent({ title, description, children, className, onPointerDownOutside, onCloseAutoFocus, container, ...props }: DialogContentProps) {
  const dialog = useContext(OpenContext);
  const open = dialog?.open ?? null;
  const reduced = useReducedMotion();
  // When the open state last changed. Radix waits for the click before treating a press as outside, and a press on the trigger
  // while the dialog leaves reopens it first, so that press must not close it again.
  const change = useRef({ open, at: 0 });
  useLayoutEffect(() => { change.current = { open, at: performance.now() }; }, [open]);
  // Where the panel grows from. A callback ref runs the moment the panel attaches, in the commit that mounts it,
  // so the origin is set before the first frame is painted.
  const [origin, setOrigin] = useState<{ x: string; y: string }>();
  const content = dialog?.content;
  const panel = useCallback((element: HTMLDivElement | null) => {
    if (content) content.current = element;
    if (!element) return;
    // A key press or a programmatic open has no point to grow from, so it grows from the centre.
    if (performance.now() - lastPress.at > 700) { setOrigin(undefined); return; }
    const box = element.getBoundingClientRect();
    const clamp = (value: number, size: number) => Math.min(Math.max(value, -size), size * 2);
    setOrigin({ x: `${clamp(lastPress.x - box.left, box.width)}px`, y: `${clamp(lastPress.y - box.top, box.height)}px` });
  }, [content]);
  const pressOutside: DialogContentProps["onPointerDownOutside"] = event => {
    onPointerDownOutside?.(event);
    if (open !== null && (!change.current.open || event.detail.originalEvent.timeStamp < change.current.at)) event.preventDefault();
  };
  const returnFocus: DialogContentProps["onCloseAutoFocus"] = event => {
    onCloseAutoFocus?.(event);
    if (event.defaultPrevented) return;
    // A command can open the next modal before this one's exit ends. Keep that task's focus.
    const nextDialog = Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"][data-state="open"]')).find(element => element !== dialog?.content.current && element.getClientRects().length > 0);
    if (nextDialog) { event.preventDefault(); return; }
    if (dialog?.trigger.current?.isConnected) return;
    const target = dialog?.opener.current;
    if (target?.isConnected && !target.matches(':disabled, [aria-disabled="true"]') && !target.closest("[inert], [hidden]") && target.getClientRects().length) {
      event.preventDefault();
      target.focus({ preventScroll: true });
    }
  };
  const classes = [styles.content, className].filter(Boolean).join(" ");
  const inner = <>
    <div className={styles.header}><DialogHeading title={title} description={description} /><DialogPrimitive.Close className={styles.close} aria-label="Close dialog"><X size={16} strokeWidth={1.75} aria-hidden="true"/></DialogPrimitive.Close></div>
    <div className={styles.body}>{children}</div>
  </>;
  // Under a bare Radix root the open state is unknown here, so CSS keyframes keyed off data-state animate the layers instead.
  const portal = container ? { container } : {};
  if (open === null) return <DialogPrimitive.Portal {...portal}>
    <DialogPrimitive.Overlay className={`${styles.overlay} ${styles.keyframes}`}/>
    <DialogPrimitive.Content {...props} onPointerDownOutside={pressOutside} onCloseAutoFocus={returnFocus} className={`${classes} ${styles.keyframes}`}>{inner}</DialogPrimitive.Content>
  </DialogPrimitive.Portal>;
  return <AnimatePresence>
    {open && <DialogPrimitive.Portal key="dialog" forceMount {...portal}>
      <DialogPrimitive.Overlay forceMount asChild><motion.div className={styles.overlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: reduced ? fade : backdropOut }} transition={reduced ? fade : backdropIn}></motion.div></DialogPrimitive.Overlay>
      <DialogPrimitive.Content {...props} onPointerDownOutside={pressOutside} onCloseAutoFocus={returnFocus} forceMount asChild><motion.div ref={panel} className={classes} style={{ originX: origin?.x, originY: origin?.y }} initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: .94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduced ? { opacity: 0, transition: fade } : { opacity: 0, scale: .98, transition: panelOut }} transition={reduced ? fade : panelIn}>{inner}</motion.div></DialogPrimitive.Content>
    </DialogPrimitive.Portal>}
  </AnimatePresence>;
}
