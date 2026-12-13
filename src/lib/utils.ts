export function cn(...classes: (string | false | null | undefined | 0)[]): string {
  return classes.filter((c) => typeof c === 'string' && c).join(' ');
}
