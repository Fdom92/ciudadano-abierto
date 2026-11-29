export const safe: (value: unknown) => string;
export const fold: (value: unknown) => string;
export const num: (value: number, digits?: number) => string;
export function link(url: string, label: string): string;
export const route: (page: string, params?: Record<string, string>) => string;
export const readJson: (path: string) => Promise<unknown>;
