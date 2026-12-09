export const darkTheme = {
  colors: {
    background: "#111",
    textPrimary: "#fff",
    textSecondary: "#666",
    accent: "#a78bfa",
    buttonBackground: "#7c3aed",
    inputBackground: "#1c1c1c",
    border: "#444",
    badgeBackground: "#2e1a5e",
    borderDashed: "#2a2a2a",
    error: "#ef4444",
    success: "#4ade80",
    successBackground: "#0d1f15",
  },
  spacing: {
    xxs: 2,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    xxxl: 48,
  },
  typography: {
    caption: { fontSize: 13, lineHeight: 18 },
    body: { fontSize: 16, lineHeight: 22 },
    input: { fontSize: 16, lineHeight: 22 },
    h2: { fontSize: 18, lineHeight: 24 },
    h1: { fontSize: 28, lineHeight: 34 },
    title: { fontSize: 34, lineHeight: 40 },
  },
  borderRadius: {
    sm: 4,
    input: 10,
    button: 10,
    round: 999,
  },
  iconSize: {
    sm: 16,
    md: 20,
    lg: 24,
    xl: 32,
  },
};

export type Theme = typeof darkTheme;
