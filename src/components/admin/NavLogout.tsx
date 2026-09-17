"use client";

import Link from "next/link";
import { useAuth, useConfig } from "@payloadcms/ui";

/**
 * Выход — последним пунктом меню, под настройками.
 *
 * Выглядит и ведёт себя как остальные пункты (та же плашка во всю ширину под
 * курсором), только красный: это действие, после которого придётся входить заново.
 * Свой значок Payload рисовал внизу вторым — он спрятан в `custom.css`.
 */
export function NavLogout() {
  const { user } = useAuth();
  const { config } = useConfig();

  if (!user) return null;

  return (
    <Link href={`${config.routes.admin}/logout`} className="cargo-logout">
      <ExitIcon />
      Выйти
    </Link>
  );
}

function ExitIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 16h2.7A1.3 1.3 0 0 0 16 14.7V5.3A1.3 1.3 0 0 0 14.7 4H12" />
      <path d="M7.3 13.3 4 10l3.3-3.3" />
      <path d="M4 10h8" />
    </svg>
  );
}
