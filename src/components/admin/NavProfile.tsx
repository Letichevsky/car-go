"use client";

import Link from "next/link";
import { useAuth, useConfig } from "@payloadcms/ui";

/**
 * Кто вошёл — серой полосой в самом верху бокового меню.
 *
 * У Payload это кнопка в правом верхнем углу: на неё нужно догадаться нажать,
 * а внутри — длинная форма. Здесь сразу видно имя, почту и вход в профиль.
 * Выход живёт внизу меню, последним пунктом (`NavLogout`).
 */
export function NavProfile() {
  const { user } = useAuth();
  const { config } = useConfig();
  const admin = config.routes.admin;

  if (!user) return null;

  const name = typeof user.name === "string" && user.name ? user.name : "Вы вошли";
  const email = typeof user.email === "string" ? user.email : "";

  return (
    <div className="cargo-profile">
      <span className="cargo-profile__name">{name}</span>
      {email && <span className="cargo-profile__email">{email}</span>}

      <Link href={`${admin}/account`} className="cargo-profile__button">
        <PersonIcon />
        Профиль
      </Link>
    </div>
  );
}

/** Знаки рисуем здесь же: в админку не тянется ни один класс с сайта */
function PersonIcon() {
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
      <path d="M10 10.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z" />
      <path d="M3.6 16.8c0-3 2.9-4.6 6.4-4.6s6.4 1.6 6.4 4.6" />
    </svg>
  );
}
