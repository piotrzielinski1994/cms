import { describe, expect, it } from 'vitest';
import { toDeliveryPoint, toGeowidgetAssets } from './geowidget';

describe('toGeowidgetAssets', () => {
  // TC-007 -> AC-004
  it('should return the sandbox URLs if the env is sandbox', () => {
    expect(toGeowidgetAssets('sandbox')).toEqual({
      script: 'https://sandbox-easy-geowidget-sdk.easypack24.net/inpost-geowidget.js',
      stylesheet: 'https://sandbox-easy-geowidget-sdk.easypack24.net/inpost-geowidget.css',
    });
  });

  // TC-007 -> AC-004
  it('should return the production URLs if the env is production', () => {
    expect(toGeowidgetAssets('production')).toEqual({
      script: 'https://geowidget.inpost.pl/inpost-geowidget.js',
      stylesheet: 'https://geowidget.inpost.pl/inpost-geowidget.css',
    });
  });
});

describe('toDeliveryPoint', () => {
  // TC-009 (mapping) -> AC-006
  it('should map the onpoint detail to a delivery point with the point name as id', () => {
    const detail = {
      name: 'KRA010',
      location: { latitude: 50.06, longitude: 19.94 },
      address: { line1: 'ul. Przykladowa 1', line2: '30-001 Krakow' },
    };
    expect(toDeliveryPoint(detail)).toEqual({
      id: 'KRA010',
      name: 'KRA010',
      address: 'ul. Przykladowa 1, 30-001 Krakow',
    });
  });

  // TC-010 -> AC-006
  it('should map an absent address to an empty string if the detail has only a name', () => {
    expect(toDeliveryPoint({ name: 'KRA010' })).toEqual({
      id: 'KRA010',
      name: 'KRA010',
      address: '',
    });
  });
});
