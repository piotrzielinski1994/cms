import { describe, expect, it } from 'vitest';
import { shipping } from './shipping';

type AnyField = Record<string, unknown> & {
  name?: string;
  type?: string;
  fields?: AnyField[];
  blocks?: { slug: string; fields: AnyField[] }[];
};

const flatten = (fields: AnyField[] = []): AnyField[] =>
  fields.flatMap((it) => [it, ...(it.name ? [] : flatten(it.fields))]);
const allNames = (fields: AnyField[] = []): string[] =>
  fields.flatMap((it) => [...(it.name ? [it.name] : []), ...allNames(it.fields)]);
const fieldOf = (fields: AnyField[] | undefined, name: string) =>
  flatten(fields).find((it) => it.name === name);
const optionValues = (field: AnyField | undefined) =>
  ((field?.options as unknown[]) ?? []).map((it) =>
    typeof it === 'string' ? it : (it as { value: string }).value,
  );

const fields = shipping.fields as unknown as AnyField[];
const methods = fieldOf(fields, 'methods');
const callAccess = (fn: unknown, user: unknown) =>
  (fn as (args: unknown) => unknown)({ req: { user } });

describe('shipping global', () => {
  // TC-024 -> AC-016
  it('should allow anonymous read and deny update if the user is not an admin', () => {
    expect(shipping.slug).toBe('shipping');
    expect(callAccess(shipping.access?.read, null)).toBe(true);
    expect(callAccess(shipping.access?.update, null)).toBe(false);
    expect(callAccess(shipping.access?.update, { id: 'u1', roles: ['user'] })).toBe(false);
    expect(callAccess(shipping.access?.update, { id: 'u2', roles: ['admin'] })).toBe(true);
  });

  // AC-016
  it('should sit in the Shop admin group', () => {
    const group = shipping.admin?.group as unknown;
    const text = typeof group === 'string' ? group : (group as Record<string, string>)?.en;
    expect(text).toBe('Shop');
  });

  // TC-024 -> AC-016
  it('should hold a methods array with method, enabled, localized label and rate', () => {
    expect(methods?.type).toBe('array');
    const method = fieldOf(methods?.fields, 'method');
    expect(method?.type).toBe('select');
    expect(optionValues(method)).toEqual(
      expect.arrayContaining(['inpost.locker', 'inpost.courier']),
    );
    expect(fieldOf(methods?.fields, 'enabled')?.type).toBe('checkbox');
    expect(fieldOf(methods?.fields, 'label')?.localized).toBe(true);
    expect(fieldOf(methods?.fields, 'rate')?.type).toBe('blocks');
  });

  // TC-024 -> AC-016
  it('should offer free, fixed and freeAbove rate blocks with a price field per currency', () => {
    const blocks = fieldOf(methods?.fields, 'rate')?.blocks ?? [];
    expect(blocks.map((it) => it.slug).sort()).toEqual(['fixed', 'free', 'freeAbove']);
    for (const slug of ['fixed', 'freeAbove']) {
      const names = allNames(blocks.find((it) => it.slug === slug)?.fields);
      expect(names).toEqual(expect.arrayContaining(['priceInUSD', 'priceInPLN']));
    }
    const freeAbove = allNames(blocks.find((it) => it.slug === 'freeAbove')?.fields);
    expect(freeAbove).toEqual(expect.arrayContaining(['thresholdInUSD', 'thresholdInPLN']));
  });
});
