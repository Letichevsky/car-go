import {
  BoxIcon,
  CartIcon,
  HomeIcon,
  KeyIcon,
  MoversIcon,
  OfficeIcon,
  ToolsIcon,
  TruckIcon,
} from "@/components/ui/icons";

/**
 * Значок услуги — один на все места: карточки на главной, выпадающий список
 * в шапке, меню на телефоне. Иначе они разъедутся при первой же правке.
 *
 * Имя значка выбирается в админке, поэтому список ключей должен совпадать
 * с вариантами поля «Значок» в `src/collections/Services.ts`. Незнакомое имя
 * не должно ронять страницу — отдаём дом.
 */
const icons: Record<string, typeof HomeIcon> = {
  home: HomeIcon,
  key: KeyIcon,
  office: OfficeIcon,
  box: BoxIcon,
  tools: ToolsIcon,
  truck: TruckIcon,
  cart: CartIcon,
  movers: MoversIcon,
};

export function serviceIcon(name: string): typeof HomeIcon {
  return icons[name] ?? HomeIcon;
}
