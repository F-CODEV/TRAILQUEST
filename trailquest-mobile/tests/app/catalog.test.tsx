import { screen, userEvent } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import * as ReactNative from 'react-native';

import { messages } from '@/i18n/messages';

import { setTextScale } from '../render';

jest.mock('expo-localization', () => ({
  useLocales: () => [
    { languageCode: 'en', languageTag: 'en-US', measurementSystem: 'metric' },
  ],
}));

const scheme = jest.spyOn(ReactNative, 'useColorScheme');
const { catalog } = messages.en;

/** `renderRouter` returns the queries of the library, which resolve once mounted. */
const open = (url: string) => renderRouter('src/app', { initialUrl: url });

const style = (value: unknown) =>
  ReactNative.StyleSheet.flatten(value as ReactNative.StyleProp<ReactNative.ViewStyle>);

describe('component catalog', () => {
  const development = __DEV__;

  beforeEach(() => {
    scheme.mockReturnValue('light');
    setTextScale(1);
  });

  afterEach(() => {
    Object.assign(globalThis, { __DEV__: development });
  });

  it('is reached from the home screen in development', async () => {
    const user = userEvent.setup();
    await open('/');

    await user.press(screen.getByRole('button', { name: catalog.open }));

    expect(screen.getByTestId('catalog-screen')).toBeOnTheScreen();
  });

  it('does not exist in a release build, not even by its link', async () => {
    Object.assign(globalThis, { __DEV__: false });

    await open('/catalog');

    expect(screen.queryByTestId('catalog-screen')).not.toBeOnTheScreen();
    expect(screen.getByTestId('home-screen')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: catalog.open })).not.toBeOnTheScreen();
  });

  it('shows every atom and molecule', async () => {
    await open('/catalog');

    for (const title of Object.values(catalog.sections)) {
      expect(screen.getByRole('header', { name: title })).toBeOnTheScreen();
    }
  });

  it.each(['light', 'dark'] as const)(
    'gives text room to grow and names every control, in %s theme at 200%%',
    async (name) => {
      scheme.mockReturnValue(name);
      setTextScale(2);

      await open('/catalog');

      const content = screen.getByTestId('catalog-screen');
      const texts = content.queryAll(
        (node) => node.type === 'Text' || node.type === 'TextInput',
      );
      expect(texts.length).toBeGreaterThan(0);
      for (const text of texts) {
        expect(text.props['allowFontScaling']).not.toBe(false);
        expect(text.props['maxFontSizeMultiplier']).toBeUndefined();
        // Only the hero figure stays in one line, and it shrinks to fit.
        if (text.props['numberOfLines'] !== undefined) {
          expect(text.props['adjustsFontSizeToFit']).toBe(true);
        }
        for (let box: typeof text | null = text; box !== null; box = box.parent) {
          expect(style(box.props['style'])?.height).toBeUndefined();
          expect(style(box.props['style'])?.maxHeight).toBeUndefined();
        }
      }
      for (const button of screen.getAllByRole('button')) {
        expect(button).toHaveAccessibleName(/\p{L}/u);
      }
    },
  );
});
