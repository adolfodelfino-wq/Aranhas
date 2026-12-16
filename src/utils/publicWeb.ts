/// <reference types="vite/client" />

// Também protege o domínio próprio se a hospedagem omitir o modo public-web.
export function isPublicWeb(host: string, mode: string) {
  return mode === 'public-web' || ['nexusclinico.com.br', 'www.nexusclinico.com.br'].includes(host.toLowerCase());
}
export const publicWeb = isPublicWeb(typeof window === 'undefined' ? '' : window.location.hostname, import.meta.env.MODE);
