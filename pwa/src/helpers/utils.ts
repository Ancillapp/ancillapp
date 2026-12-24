import type { TemplateResult } from 'lit';

export const urlBase64ToUint8Array = (base64String: string) => {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }

  return outputArray;
};

const scriptsPromiseCache = new Map<string, Promise<unknown>>();

export const importIIFE = (src: string) => {
  const cachedScriptPromise = scriptsPromiseCache.get(src);

  if (cachedScriptPromise) {
    return cachedScriptPromise;
  }

  const scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.defer = true;
    script.addEventListener('load', resolve, { once: true });
    script.addEventListener('error', reject, { once: true });
    document.head.appendChild(script);
  });

  scriptsPromiseCache.set(src, scriptPromise);

  return scriptPromise;
};

export const debounce = <
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  F extends (...args: any) => any = (...args: any) => any,
>(
  fn: F,
  delay: number,
): F => {
  let timer: number | null = null;

  return ((...args) =>
    new Promise((resolve, reject) => {
      if (timer) {
        window.clearTimeout(timer);
      }

      timer = window.setTimeout(async () => {
        try {
          const result = await fn(...args);
          resolve(result);
        } catch (error) {
          reject(error);
        }
      }, delay);
    })) as F;
};

export const renderToString = ({ strings, values }: TemplateResult): string => {
  const v = ([...values, ''] as (string | TemplateResult)[]).map(
    (e: string | TemplateResult) =>
      typeof e === 'object' ? renderToString(e) : e,
  );
  return strings.reduce((acc, s, i) => acc + s + v[i], '');
};

/** Moves a date parsed from `YYYY-MM-DD` (UTC midnight) to local midnight. */
export const toLocalTimeZone = (date: Date) => {
  const localTimeZoneDate = new Date(date);
  localTimeZoneDate.setMinutes(
    localTimeZoneDate.getMinutes() + localTimeZoneDate.getTimezoneOffset(),
  );

  return localTimeZoneDate;
};

export const formatDateToUrl = (date: Date) =>
  [
    date.getFullYear(),
    (date.getMonth() + 1).toString().padStart(2, '0'),
    date.getDate().toString().padStart(2, '0'),
  ].join('/');

/** Calendar day of a date in the local time zone, as `YYYY-MM-DD`. */
export const formatDateToISODay = (date: Date) =>
  formatDateToUrl(date).replaceAll('/', '-');

export const toCamelCase = (str: string) =>
  str.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
