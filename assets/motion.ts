/* ============================================================
   Liquid Glass Design System — Motion（assets/motion.ts）
   零外部依赖；弹簧物理 / 按压高光 / 长按。
   尊重 prefers-reduced-motion：立即落位，不做动画。
   ============================================================ */

import * as React from "react";

/* ---------------- 弹簧物理 ---------------- */

export type SpringOptions = {
  stiffness?: number;
  damping?: number;
  mass?: number;
  /** 收敛阈值 */
  precision?: number;
  /** 积分步长（秒），默认 1/60 */
  dt?: number;
};

export type SpringStepResult = {
  value: number;
  velocity: number;
  done: boolean;
};

const SPRING_DEFAULTS = { stiffness: 170, damping: 26, mass: 1, precision: 0.01, dt: 1 / 60 };

/**
 * 纯函数：对弹簧系统积分一步，返回下一状态的 value / velocity / done。
 * 不读写任何外部状态，可安全用于测试与动画循环。
 */
export function springStep(
  current: number,
  target: number,
  velocity: number,
  opts: SpringOptions = {}
): SpringStepResult {
  const stiffness = opts.stiffness ?? SPRING_DEFAULTS.stiffness;
  const damping = opts.damping ?? SPRING_DEFAULTS.damping;
  const mass = opts.mass ?? SPRING_DEFAULTS.mass;
  const precision = opts.precision ?? SPRING_DEFAULTS.precision;
  const dt = opts.dt ?? SPRING_DEFAULTS.dt;

  const force = -stiffness * (current - target);
  const damper = -damping * velocity;
  const acceleration = (force + damper) / mass;

  const nextVelocity = velocity + acceleration * dt;
  const nextValue = current + nextVelocity * dt;

  const done = Math.abs(nextVelocity) < precision && Math.abs(nextValue - target) < precision;
  if (done) return { value: target, velocity: 0, done: true };
  return { value: nextValue, velocity: nextVelocity, done: false };
}

/* ---------------- prefers-reduced-motion ---------------- */

/** 当前是否处于 prefers-reduced-motion（SSR 安全；无 matchMedia 时返回 false）。 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** 订阅 prefers-reduced-motion 变化。 */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState<boolean>(prefersReducedMotion);
  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    onChange();
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", onChange);
      else mq.removeListener(onChange);
    };
  }, []);
  return reduced;
}

/* ---------------- useSpring ---------------- */

export type UseSpringOptions = SpringOptions & { immediate?: boolean };

/**
 * 弹簧动画：把 target 平滑过渡到返回值。
 * immediate 或 prefers-reduced-motion 时立即落位（直接返回 target，不启动 rAF）。
 */
export function useSpring(target: number, opts: UseSpringOptions = {}): number {
  const reduced = usePrefersReducedMotion();
  const immediate = !!opts.immediate || reduced;

  const [animated, setAnimated] = React.useState<number>(target);
  const valueRef = React.useRef<number>(target);
  const velocityRef = React.useRef<number>(0);
  const rafRef = React.useRef<number | null>(null);

  const { stiffness, damping, mass, precision } = opts;

  React.useEffect(() => {
    if (immediate) {
      velocityRef.current = 0;
      valueRef.current = target;
      setAnimated(target);
      return;
    }
    let last = typeof performance !== "undefined" ? performance.now() : Date.now();
    const tick = (now: number) => {
      const elapsed = (now - last) / 1000;
      last = now;
      const dt = elapsed > 0 && elapsed < 0.064 ? elapsed : 1 / 60;
      const step = springStep(valueRef.current, target, velocityRef.current, {
        stiffness,
        damping,
        mass,
        precision,
        dt,
      });
      valueRef.current = step.value;
      velocityRef.current = step.velocity;
      setAnimated(step.value);
      if (step.done) {
        rafRef.current = null;
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [target, immediate, stiffness, damping, mass, precision]);

  return immediate ? target : animated;
}

/* ---------------- usePress ---------------- */

export type PressHandlers = {
  onPointerDown: React.PointerEventHandler<HTMLElement>;
  onPointerMove: React.PointerEventHandler<HTMLElement>;
  onPointerUp: React.PointerEventHandler<HTMLElement>;
  onPointerLeave: React.PointerEventHandler<HTMLElement>;
  onPointerCancel: React.PointerEventHandler<HTMLElement>;
};

export type UsePressResult = {
  /** 是否处于按下状态 */
  pressed: boolean;
  /** 可直接展开到元素的 pointer handlers */
  handlers: PressHandlers;
  /** 指针相对坐标，写入 --lg-x / --lg-y */
  style: React.CSSProperties;
  /** 便于直接绑定：data-press={dataPress || undefined} */
  dataPress: boolean;
  "data-press": boolean;
};

/**
 * 按压交互：追踪指针位置写入 --lg-x / --lg-y 高光坐标，按下时置 data-press。
 * 组件把返回的 handlers / style / dataPress 展开到目标元素即可。
 */
export function usePress(): UsePressResult {
  const [pressed, setPressed] = React.useState(false);
  const [pos, setPos] = React.useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const track = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setPos({ x, y });
    try {
      el.style.setProperty("--lg-x", x + "px");
      el.style.setProperty("--lg-y", y + "px");
    } catch {
      /* ignore */
    }
  };

  const handlers: PressHandlers = {
    onPointerDown: (e) => {
      track(e);
      try {
        if (e.pointerId != null && e.currentTarget.setPointerCapture) {
          e.currentTarget.setPointerCapture(e.pointerId);
        }
      } catch {
        /* ignore */
      }
      setPressed(true);
    },
    onPointerMove: (e) => {
      if (pressed) track(e);
    },
    onPointerUp: () => setPressed(false),
    onPointerLeave: () => setPressed(false),
    onPointerCancel: () => setPressed(false),
  };

  const style = { "--lg-x": pos.x + "px", "--lg-y": pos.y + "px" } as React.CSSProperties;
  return { pressed, handlers, style, dataPress: pressed, "data-press": pressed };
}

/* ---------------- useHold ---------------- */

export type UseHoldResult = {
  /** 是否已持续按住超过 ms */
  held: boolean;
  handlers: {
    onPointerDown: React.PointerEventHandler<HTMLElement>;
    onPointerUp: React.PointerEventHandler<HTMLElement>;
    onPointerLeave: React.PointerEventHandler<HTMLElement>;
    onPointerCancel: React.PointerEventHandler<HTMLElement>;
  };
};

/** 长按：按住达到 ms（默认 150ms）后 held 变为 true，松开/离开即复位。 */
export function useHold(ms = 150): UseHoldResult {
  const [held, setHeld] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = () => {
    if (timer.current != null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    setHeld(false);
  };

  React.useEffect(() => () => {
    if (timer.current != null) clearTimeout(timer.current);
  }, []);

  const handlers = {
    onPointerDown: () => {
      if (timer.current != null) clearTimeout(timer.current);
      timer.current = setTimeout(() => setHeld(true), Math.max(0, ms));
    },
    onPointerUp: clear,
    onPointerLeave: clear,
    onPointerCancel: clear,
  };

  return { held, handlers };
}
