"use client";

import { createContext, useContext } from "react";
import type { SiteContacts } from "@/lib/content";

/**
 * Контакты для клиентских блоков.
 *
 * Телефон и мессенджеры ведутся в админке, а форма заявки, липкая панель и меню
 * на телефоне — клиентские: в базу они сходить не могут. Серверный макет кладёт
 * контакты сюда, блоки берут их хуком — и не тянут за собой пропсы через
 * половину дерева.
 */
const ContactsContext = createContext<SiteContacts | null>(null);

export function ContactsProvider({
  value,
  children,
}: {
  value: SiteContacts;
  children: React.ReactNode;
}) {
  return <ContactsContext value={value}>{children}</ContactsContext>;
}

export function useContacts(): SiteContacts {
  const contacts = useContext(ContactsContext);

  // провайдер стоит в макете локали и на странице 404 — если его нет,
  // блок отрисован где-то мимо них, и это ошибка сборки страницы
  if (!contacts) throw new Error("useContacts вызван вне ContactsProvider");

  return contacts;
}
