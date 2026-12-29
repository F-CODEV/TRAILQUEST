/** Links from outside the app, delivered the way the device delivers them. */
import { act } from '@testing-library/react-native';
import type * as Linking from 'expo-linking';
import { renderRouter } from 'expo-router/testing-library';

// The testing library replaces this module, and the router copies its functions on
// first use: spy on the replacement itself, once, before anything renders.
const linking = jest.requireMock<typeof Linking>('expo-linking');
const linkingURL = jest.spyOn(linking, 'getLinkingURL');
const linkListener = jest.spyOn(linking, 'addEventListener');

/** Forgets the link that started the previous test. */
export const resetLinks = () => {
  linkingURL.mockReset();
  linkListener.mockClear();
};

/**
 * Starts the app from a link, as the device does: the whole URL goes to the router,
 * which `initialUrl` would cut down to its path.
 */
export const openLink = (link: string) => {
  linkingURL.mockReturnValue(link);
  return renderRouter('src/app', { initialUrl: null });
};

/** A link that arrives while the app is open. */
export const receiveLink = async (url: string) => {
  await act(() => {
    for (const [, listener] of linkListener.mock.calls) listener({ url });
  });
};
