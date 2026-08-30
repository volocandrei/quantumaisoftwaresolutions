import { useRef } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { useMagnetic } from "../../lib/useMagnetic";
import { Arrow } from "./Primitives";

/**
 * THE QUANTUM BUTTON
 *
 * One component, every variant. `chromatic` is the site's primary CTA: a light
 * inner surface held inside a slowly-turning spectrum edge, with a gloss layer
 * above it that shifts on hover so the surface reads as reflective.
 *
 * The gloss is a real child element rather than a pseudo-element because the
 * chromatic ring and bloom already occupy ::before and ::after, and the gloss
 * has to animate independently of both.
 *
 * `magnetic` makes the control drift a few pixels toward the pointer. It is
 * reserved for the one CTA that matters most on a given screen — applied
 * broadly it stops reading as attention and starts reading as instability.
 */

export type ButtonVariant =
  "chromatic" | "primary" | "secondary" | "quiet" | "ghost";

type Common = {
  variant?: ButtonVariant;
  size?: "md" | "sm";
  /** Trailing arrow that advances on hover. */
  arrow?: boolean;
  /** Pointer-following drift. Use on one control per screen. */
  magnetic?: boolean;
  className?: string;
  children: ReactNode;
};

type AsLink = Common & { to: string; onClick?: () => void };
type AsButton = Common & {
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
};

const CLASS: Record<ButtonVariant, string> = {
  chromatic: "btn chroma btn--chromatic",
  primary: "btn btn--primary",
  secondary: "btn",
  quiet: "btn btn--quiet",
  ghost: "btn btn--quiet btn--ghost",
};

function inner(children: ReactNode, _variant: ButtonVariant, arrow: boolean) {
  return (
    <>
      {children}
      {arrow && <Arrow />}
    </>
  );
}

export function Button(props: AsLink | AsButton) {
  const {
    variant = "secondary",
    size = "md",
    arrow = true,
    magnetic = false,
    className = "",
    children,
  } = props;

  const ref = useRef<HTMLElement>(null);
  useMagnetic(ref, magnetic);

  const classes = [CLASS[variant], size === "sm" ? "btn--sm" : "", className]
    .filter(Boolean)
    .join(" ");

  if ("to" in props) {
    return (
      <Link
        ref={ref as React.Ref<HTMLAnchorElement>}
        to={props.to}
        className={classes}
        onClick={props.onClick}
      >
        {inner(children, variant, arrow)}
      </Link>
    );
  }

  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type={props.type ?? "button"}
      className={classes}
      onClick={props.onClick}
      disabled={props.disabled}
    >
      {inner(children, variant, arrow)}
    </button>
  );
}
