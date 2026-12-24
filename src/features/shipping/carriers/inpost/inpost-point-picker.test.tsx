import { act, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Picker = typeof import('./inpost-point-picker').InpostPointPicker;
type WithProviders = typeof import('@/utils/tests').withProviders;

let InpostPointPicker: Picker;
let withProviders: WithProviders;

const geowidgetScripts = () => document.querySelectorAll('script[src*="inpost-geowidget.js"]');
const geowidgetStylesheets = () => document.querySelectorAll('link[href*="inpost-geowidget.css"]');

const renderPicker = (onSelect = vi.fn()) => {
  const ui: ReactNode = <InpostPointPicker serviceId="locker" locale="pl" onSelect={onSelect} />;
  return { onSelect, ...render(withProviders(ui)) };
};

const loadScript = async () => {
  await waitFor(() => expect(geowidgetScripts()).toHaveLength(1));
  act(() => {
    geowidgetScripts()[0].dispatchEvent(new Event('load'));
  });
};

describe('InpostPointPicker', () => {
  beforeEach(async () => {
    for (const el of document.head.querySelectorAll('script, link')) el.remove();
    vi.resetModules();
    ({ InpostPointPicker } = await import('./inpost-point-picker'));
    ({ withProviders } = await import('@/utils/tests'));
  });

  // TC-006 -> AC-004
  it('should render the Geowidget element in the given language if mounted', async () => {
    renderPicker();
    await loadScript();
    await waitFor(() => expect(document.querySelector('inpost-geowidget')).not.toBeNull());
    expect(document.querySelector('inpost-geowidget')).toHaveAttribute('language', 'pl');
  });

  // TC-008 -> AC-004
  it('should add the Geowidget script and stylesheet only once if the picker is opened three times', async () => {
    renderPicker().unmount();
    renderPicker().unmount();
    renderPicker();
    await waitFor(() => expect(geowidgetScripts().length).toBeGreaterThan(0));
    expect(geowidgetScripts()).toHaveLength(1);
    expect(geowidgetStylesheets()).toHaveLength(1);
  });

  // TC-009 -> AC-005, AC-006
  it('should call onSelect with a delivery point if Geowidget dispatches onpoint', async () => {
    const { onSelect } = renderPicker();
    await loadScript();
    await waitFor(() => expect(document.querySelector('inpost-geowidget')).not.toBeNull());
    act(() => {
      document.dispatchEvent(
        new CustomEvent('onpoint', {
          detail: {
            name: 'KRA010',
            address: { line1: 'ul. Przykladowa 1', line2: '30-001 Krakow' },
          },
        }),
      );
    });
    expect(onSelect).toHaveBeenCalledWith({
      id: 'KRA010',
      name: 'KRA010',
      address: 'ul. Przykladowa 1, 30-001 Krakow',
    });
  });

  // TC-011 -> AC-007
  it('should show an error alert if the Geowidget script fails to load', async () => {
    renderPicker();
    await waitFor(() => expect(geowidgetScripts()).toHaveLength(1));
    act(() => {
      geowidgetScripts()[0].dispatchEvent(new Event('error'));
    });
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The pickup point map could not be loaded.',
    );
  });
});
