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

/** Icons grow with the text size of the device, from these sizes. */
export const iconSize = { sm: 16, md: 24, lg: 48 } as const;

/** From this text scale, what shares a line at the default size is stacked. */
export const largeTextScale = 1.5;

/** How a control looks while a finger is on it. */
export const pressedOpacity = 0.7;
