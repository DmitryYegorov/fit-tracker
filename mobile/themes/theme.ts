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
    xs: 8,
    sm: 14,
    md: 16,
    lg: 24,
    xl: 36,
  },
  fontSize: {
    body: 14,
    input: 16,
    h2: 16, // subtitle
    h1: 32,
    icon: 24,
  },
  borderRadius: {
    input: 10,
    button: 10,
  },
};

export type Theme = typeof darkTheme;
