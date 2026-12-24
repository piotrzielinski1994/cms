import { describe, expect, it } from 'vitest';
import { en } from './en';
import { pl } from './pl';

type Messages = { [key: string]: string | Messages };

const entries = (messages: Messages, prefix = ''): [string, string][] =>
  Object.entries(messages).flatMap(([key, value]) =>
    typeof value === 'string' ? [[`${prefix}${key}`, value]] : entries(value, `${prefix}${key}.`),
  );

const enEntries = entries(en as unknown as Messages);
const plValues = new Map(entries(pl as unknown as Messages));

const newShippingStrings = [
  'Delivery',
  'Free',
  'Change',
  'Shipping',
  'No delivery method is available for this order.',
  'The pickup point map could not be loaded.',
  'The selected delivery is no longer available. Choose a delivery method again.',
];

describe('locale keys', () => {
  // TC-027 -> AC-019
  it('should hold every new shipping string in both en and pl if the en locale has it', () => {
    for (const text of newShippingStrings) {
      const keys = enEntries.filter(([, value]) => value === text).map(([key]) => key);
      expect(keys, text).not.toHaveLength(0);
      for (const key of keys) expect(plValues.get(key), key).toEqual(expect.stringMatching(/\S/));
    }
    expect([...plValues.keys()].sort()).toEqual(enEntries.map(([key]) => key).sort());
  });
});
