// What keeps private things out of the statistics.

/** What the player's browser says about being counted. */
export interface Wishes {
  storage: Pick<Storage, 'getItem'>;
  navigator: { doNotTrack?: string | null; globalPrivacyControl?: boolean };
}

/** Set by the box on the privacy page, which has a script of its own. */
export const NO_STATISTICS = 'parley-no-statistics';

export const mayCount = ({ storage, navigator }: Wishes): boolean =>
  storage.getItem(NO_STATISTICS) === null &&
  navigator.doNotTrack !== '1' &&
  navigator.globalPrivacyControl !== true;

/** An address can hold an invitation or the answer to a sign-in after the "?" or "#". */
const cleanValue = (value: unknown): unknown =>
  typeof value === 'string' && /^https?:/.test(value) ? value.replace(/[?#].*$/s, '') : value;

export const cleanProperties = <T extends Record<string, unknown>>(properties: T): T =>
  Object.fromEntries(
    Object.entries(properties).map(([name, value]) => [name, cleanValue(value)]),
  ) as T;
