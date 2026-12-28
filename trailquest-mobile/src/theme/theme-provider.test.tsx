import { act, renderHook } from '@testing-library/react-native';
import Storage from 'expo-sqlite/kv-store';
import * as ReactNative from 'react-native';

import { palettes } from './colors';
import { ThemeProvider, useTheme } from './theme-provider';

const systemScheme = jest.spyOn(ReactNative, 'useColorScheme');

const renderTheme = () => renderHook(useTheme, { wrapper: ThemeProvider });

describe('ThemeProvider', () => {
  beforeEach(() => {
    Storage.clearSync();
    systemScheme.mockReturnValue('light');
  });

  it('follows the system while nothing was chosen', async () => {
    systemScheme.mockReturnValue('dark');

    const { result } = await renderTheme();

    expect(result.current.preference).toBe('system');
    expect(result.current.scheme).toBe('dark');
    expect(result.current.colors).toBe(palettes.dark);
  });

  it('applies a theme chosen by hand', async () => {
    const { result } = await renderTheme();

    await act(() => {
      result.current.setPreference('dark');
    });

    expect(result.current.colors).toBe(palettes.dark);
  });

  it('keeps the choice after the app starts again', async () => {
    const first = await renderTheme();
    await act(() => {
      first.result.current.setPreference('dark');
    });
    await first.unmount();

    const { result } = await renderTheme();

    expect(result.current.preference).toBe('dark');
    expect(result.current.scheme).toBe('dark');
  });

  it('follows the system when the storage cannot be read', async () => {
    jest.spyOn(Storage, 'getItemSync').mockImplementationOnce(() => {
      throw new Error('database is corrupted');
    });

    const { result } = await renderTheme();

    expect(result.current.preference).toBe('system');
  });

  it('applies the choice even when it cannot be saved', async () => {
    jest.spyOn(Storage, 'setItemSync').mockImplementationOnce(() => {
      throw new Error('disk is full');
    });
    const { result } = await renderTheme();

    await act(() => {
      result.current.setPreference('dark');
    });

    expect(result.current.scheme).toBe('dark');
  });
});
