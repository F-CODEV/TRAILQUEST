/** Scale of 4. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

/** Side margin of every screen. */
export const screenMargin = spacing.xl;

export const radius = { notice: 12, button: 14, panel: 22 } as const;

export const borderWidth = { thin: 1, thick: 2 } as const;

/** Minimum touch area; `run` is for the controls used while running. */
export const touchTarget = { min: 48, run: 64 } as const;
