"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { createContext, useCallback, useContext, useLayoutEffect, useRef, useState } from "react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotionConfig as useReducedMotion } from "motion/react";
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
const OpenContext = createContext<boolean | null>(null);

export function Dialog({ open: openProp, defaultOpen = false, onOpenChange, ...props }: ComponentPropsWithoutRef<typeof DialogPrimitive.Root>) {
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const open = openProp ?? uncontrolled;
  const setOpen = useCallback((next: boolean) => { if (openProp === undefined) setUncontrolled(next); onOpenChange?.(next); }, [openProp, onOpenChange]);
  return <OpenContext.Provider value={open}><DialogPrimitive.Root {...props} open={open} onOpenChange={setOpen}/></OpenContext.Provider>;
}

export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export interface DialogContentProps extends ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
  title: string;
  description?: string;
  children: ReactNode;
  /** Paint inside this element. A native dialog needs its content inside it, because a body portal would sit behind it. */
  container?: HTMLElement | null;
}

const fade: Transition = { duration: motionTokens.duration.instant };

/** When the title or description changes while open, the new copy rises in and the old copy leaves upward. */
function SwapText({ text }: { text: string }) {
  const reduced = useReducedMotion();
  return <AnimatePresence mode="popLayout" initial={false}>
    <motion.span key={text} className={styles.swap} initial={reduced ? false : { opacity: 0, y: "0.3em", filter: `blur(${motionTokens.blur.soft}px)` }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: "-0.3em", filter: `blur(${motionTokens.blur.subtle}px)`, transition: { duration: motionTokens.duration.fast, ease: [...motionTokens.ease.standard] } }} transition={{ duration: motionTokens.duration.standard, ease: [...motionTokens.ease.enter] }}>{text}</motion.span>
  </AnimatePresence>;
}

export function DialogContent({ title, description, children, className, onPointerDownOutside, container, ...props }: DialogContentProps) {
  const open = useContext(OpenContext);
  const reduced = useReducedMotion();
  // When the open state last changed. Radix waits for the click before treating a press as outside, and a press on the trigger
  // while the dialog leaves reopens it first, so that press must not close it again.
  const change = useRef({ open, at: 0 });
  useLayoutEffect(() => { change.current = { open, at: performance.now() }; }, [open]);
  // Where the panel grows from. A callback ref runs the moment the panel attaches, in the commit that mounts it,
  // so the origin is set before the first frame is painted.
  const [origin, setOrigin] = useState<{ x: string; y: string }>();
  const panel = useCallback((element: HTMLDivElement | null) => {
    if (!element) return;
    // A key press or a programmatic open has no point to grow from, so it grows from the centre.
    if (performance.now() - lastPress.at > 700) { setOrigin(undefined); return; }
    const box = element.getBoundingClientRect();
    const clamp = (value: number, size: number) => Math.min(Math.max(value, -size), size * 2);
    setOrigin({ x: `${clamp(lastPress.x - box.left, box.width)}px`, y: `${clamp(lastPress.y - box.top, box.height)}px` });
  }, []);
  const pressOutside: DialogContentProps["onPointerDownOutside"] = event => {
    onPointerDownOutside?.(event);
    if (open !== null && (!change.current.open || event.detail.originalEvent.timeStamp < change.current.at)) event.preventDefault();
  };
  const classes = [styles.content, className].filter(Boolean).join(" ");
  const inner = <>
    <div className={styles.header}><div><DialogPrimitive.Title className={styles.title}><SwapText text={title}/></DialogPrimitive.Title>{description ? <DialogPrimitive.Description className={styles.description}><SwapText text={description}/></DialogPrimitive.Description> : null}</div><DialogPrimitive.Close className={styles.close} aria-label="Close dialog"><X size={16} strokeWidth={1.75} aria-hidden="true"/></DialogPrimitive.Close></div>
    <div className={styles.body}>{children}</div>
  </>;
  // Under a bare Radix root the open state is unknown here, so CSS keyframes keyed off data-state animate the layers instead.
  const portal = container ? { container } : {};
  if (open === null) return <DialogPrimitive.Portal {...portal}>
    <DialogPrimitive.Overlay className={`${styles.overlay} ${styles.keyframes}`}/>
    <DialogPrimitive.Content {...props} onPointerDownOutside={pressOutside} className={`${classes} ${styles.keyframes}`}>{inner}</DialogPrimitive.Content>
  </DialogPrimitive.Portal>;
  return <AnimatePresence>
    {open && <DialogPrimitive.Portal key="dialog" forceMount {...portal}>
      <DialogPrimitive.Overlay forceMount asChild><motion.div className={styles.overlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: reduced ? fade : backdropOut }} transition={reduced ? fade : backdropIn}></motion.div></DialogPrimitive.Overlay>
      <DialogPrimitive.Content {...props} onPointerDownOutside={pressOutside} forceMount asChild><motion.div ref={panel} className={classes} style={{ originX: origin?.x, originY: origin?.y }} initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: .94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduced ? { opacity: 0, transition: fade } : { opacity: 0, scale: .98, transition: panelOut }} transition={reduced ? fade : panelIn}>{inner}</motion.div></DialogPrimitive.Content>
    </DialogPrimitive.Portal>}
  </AnimatePresence>;
}
