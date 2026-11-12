import * as React from "react";
import type { ReactNode } from "react";
import Link from "next/link";

type ButtonProps = {
  children: ReactNode;
  variant?: "primary" | "secondary";
  href?: string;
  className?: string;
};

export default function Button({
  children,
  variant = "primary",
  href,
  className = ""
}: ButtonProps) {
  const classNames = `button ${variant} ${className}`.trim();

  if (href) {
    return (
      <Link href={href} className={classNames} prefetch={false}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" className={classNames}>
      {children}
    </button>
  );
}
