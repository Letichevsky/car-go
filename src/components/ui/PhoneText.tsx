"use client";

import { useContacts } from "@/components/site/ContactsProvider";

/**
 * Номер телефона одним куском.
 * Знак «+» в Plus Jakarta Sans сидит заметно ниже середины цифр — приподнимаем его,
 * иначе в строке он выглядит провалившимся. Цифры моноширинные, чтобы номер не «дышал».
 *
 * Блок клиентский: номер приходит из админки через контекст, и так он работает
 * одинаково и в подвале, и внутри меню на телефоне — а оно клиентское.
 */
export function PhoneText({ className = "" }: { className?: string }) {
  const { phone } = useContacts();
  const [plus, ...rest] = phone;

  return (
    <span className={`inline-flex items-center tabular-nums ${className}`}>
      <span aria-hidden className="relative top-[-0.06em]">
        {plus}
      </span>
      {rest.join("")}
    </span>
  );
}
