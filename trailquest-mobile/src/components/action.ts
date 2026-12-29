/** What a component offers to do about what it says. */
export interface Action {
  readonly label: string;
  readonly onPress: () => void;
}
