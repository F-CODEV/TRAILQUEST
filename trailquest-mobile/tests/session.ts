/** The session and the server behind the screens, for tests that render the app. */
import * as SecureStore from 'expo-secure-store';

import { resetAuth } from '@/features/auth/auth';
import { createSecureSessionStorage } from '@/features/auth/infrastructure/secure-session-storage';

import { createFakeAuthServer, fakeSession } from './fakes/auth-server';

const secureStore = jest.requireMock<{ items: Map<string, string> }>('expo-secure-store');

/** What a signed-in app left on the device. Call it before opening the app. */
export async function storeSession(session = fakeSession()): Promise<void> {
  await createSecureSessionStorage(SecureStore).setItem(
    'trailquest.session',
    JSON.stringify(session),
  );
}

export const storedItems = () => secureStore.items;

/** Every test starts on a new device, with a server that accepts everything. */
export function withFakeAuthServer() {
  const server = { current: createFakeAuthServer() };
  let network: jest.SpiedFunction<typeof fetch> | undefined;

  beforeEach(() => {
    resetAuth();
    secureStore.items.clear();
    server.current = createFakeAuthServer();
    network = jest
      .spyOn(globalThis, 'fetch')
      .mockImplementation((input, init) => server.current.fetch(input, init));
  });
  afterEach(() => {
    resetAuth();
    // Only this one: other spies, such as the ones on links, stay for the file.
    network?.mockRestore();
  });

  return server;
}
