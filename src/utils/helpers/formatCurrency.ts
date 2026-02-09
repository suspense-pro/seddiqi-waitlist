export const formatCurrency = (
  value: number,
  currency: string = "AED",
  locale: string = "en-AE"
): string => {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
};
