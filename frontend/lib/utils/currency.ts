export type FormatRupiahOptions = {
  decimals?: number;
  suffix?: string;
};

export function formatRupiah(amount: number, options: FormatRupiahOptions = {}) {
  const normalized = Number.isFinite(amount) ? amount : 0;
  const decimals = options.decimals ?? 0;
  const suffix = options.suffix ?? (decimals === 0 ? ',-' : '');
  const absoluteValue = Math.abs(normalized);
  const formattedValue = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(absoluteValue);
  const currencyPrefix = normalized < 0 ? '-Rp.' : 'Rp.';

  return `${currencyPrefix}${formattedValue}${suffix}`;
}
