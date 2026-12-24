import { describe, expect, it } from 'vitest';
import { shippingField } from './shipping';

type AnyField = {
  name?: string;
  type?: string;
  fields?: AnyField[];
  admin?: { readOnly?: boolean };
};

const names = (fields: AnyField[] = []) => fields.map((it) => it.name);

describe('shippingField', () => {
  // AC-014
  it('should be a read-only shipping group with method, carrier, label, cost and point', () => {
    const field = shippingField as unknown as AnyField;
    expect(field.name).toBe('shipping');
    expect(field.type).toBe('group');
    expect(field.admin?.readOnly).toBe(true);
    expect(names(field.fields)).toEqual(
      expect.arrayContaining(['method', 'carrier', 'label', 'cost', 'point']),
    );
    const point = field.fields?.find((it) => it.name === 'point');
    expect(names(point?.fields)).toEqual(expect.arrayContaining(['id', 'name', 'address']));
  });
});
