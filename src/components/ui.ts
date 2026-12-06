/** Joins class names, skipping falsy values. */
export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export const buttonPrimary =
  "inline-flex h-9 items-center justify-center gap-2 rounded-md bg-stone-900 px-3.5 text-sm font-medium text-white transition-colors hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60";

export const buttonSecondary =
  "inline-flex h-9 items-center justify-center gap-2 rounded-md border border-stone-300 bg-white px-3.5 text-sm font-medium text-stone-800 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60";

export const buttonDanger =
  "inline-flex h-9 items-center justify-center gap-2 rounded-md border border-red-200 bg-white px-3.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60";

export const buttonDangerSolid =
  "inline-flex h-9 items-center justify-center gap-2 rounded-md bg-red-600 px-3.5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60";

export const inputBase =
  "block h-9 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-500 focus:outline-none aria-[invalid=true]:border-red-400";

export const labelBase = "mb-1 block text-[13px] font-medium text-stone-700";

export const panel = "rounded-lg border border-stone-200 bg-white";
