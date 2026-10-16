import { cloneElement, createElement, forwardRef, isValidElement } from "react";
import type { ComponentType, ForwardRefExoticComponent, ReactElement, ReactNode } from "react";

// Arc's source passes `render={<element />}` to Radix parts. Radix spells the same
// idea `asChild`, so this maps one onto the other and the Arc files stay as published.
type WithRender<T> = {
  [K in keyof T]: T[K] extends ComponentType<infer P> ? ForwardRefExoticComponent<P & { render?: ReactElement }> : T[K];
};

function withRender(Part: ComponentType<any>) {
  const Wrapped = forwardRef<unknown, { render?: ReactElement; children?: ReactNode }>(function Renderable({ render, children, ...rest }, ref) {
    if (!isValidElement(render)) return createElement(Part, { ...rest, ref }, children);
    const own = (render.props as { children?: ReactNode }).children;
    return createElement(Part, { ...rest, ref, asChild: true }, cloneElement(render, undefined, own ?? children));
  });
  Wrapped.displayName = Part.displayName;
  return Wrapped;
}

export function renderable<T extends object>(namespace: T): WithRender<T> {
  const out: Record<string, unknown> = {};
  for (const [name, part] of Object.entries(namespace)) {
    const isPart = typeof part === "function" || (typeof part === "object" && part !== null && "$$typeof" in part);
    out[name] = isPart && /^[A-Z]/.test(name) ? withRender(part as ComponentType<any>) : part;
  }
  return out as WithRender<T>;
}
