const dirham = new Intl.NumberFormat('fr-MA', {
  style: 'currency',
  currency: 'MAD',
  minimumFractionDigits: 2,
});

/** Formate un montant en dirhams marocains, ex. « 145,00 MAD ». */
export function money(amount: number): string {
  return dirham.format(amount);
}
