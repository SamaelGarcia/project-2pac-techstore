const LOCALE = import.meta.env.VITE_LOCALE ?? 'es-HN';
const CURRENCY = import.meta.env.VITE_CURRENCY ?? 'HNL';

export const formatMoney = (value?: number | null) =>
  new Intl.NumberFormat(LOCALE, { style: 'currency', currency: CURRENCY })
    .format(Number(value ?? 0));
