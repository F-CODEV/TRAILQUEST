/** Why an operation did not happen. The screens translate each one. */
export type AuthFailure =
  | 'invalid-credentials'
  | 'email-not-confirmed'
  | 'weak-password'
  | 'same-password'
  | 'too-many-attempts'
  | 'invalid-link'
  | 'offline'
  | 'unavailable'
  | 'unexpected';

export type Outcome =
  { readonly ok: true } | { readonly ok: false; readonly failure: AuthFailure };

/** For a request to the API. `offline` keeps the session: try again later. */
export type AccessToken =
  | { readonly status: 'available'; readonly token: string }
  | { readonly status: 'offline' }
  | { readonly status: 'signed-out' };

/** What the link of an email brings back. */
export interface EmailLink {
  readonly code: string;
  readonly flowId?: string | undefined;
}

export interface Auth {
  signIn(email: string, password: string): Promise<Outcome>;
  /**
   * Succeeds in the same way whether the email already had an account or not, and
   * the next step is always in the inbox.
   */
  signUp(email: string, password: string): Promise<Outcome>;
  /** Removes the session of this device. It does not wait for the network. */
  signOut(): Promise<void>;
  /** Succeeds whether there is an account with that email or not. */
  requestPasswordReset(email: string): Promise<Outcome>;
  /** Turns the code of a link into a session. */
  openEmailLink(link: EmailLink): Promise<Outcome>;
  changePassword(password: string): Promise<Outcome>;
  accessToken(): Promise<AccessToken>;
}
