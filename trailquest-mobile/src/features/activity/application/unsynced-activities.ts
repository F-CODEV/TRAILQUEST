/**
 * How many runs saved on this phone have not reached the server. None can exist
 * until H2-06 creates the local tables, which implements this.
 */
export function countUnsyncedActivities(): Promise<number> {
  return Promise.resolve(0);
}
