import { Theme } from "@/themes/theme";
import { useTheme } from "@/themes/theme-context";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  text: string;
  style?: "active" | "archived";
};

export function Badge({ text, style = "active" }: Props) {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  let styleObj = {
    badge: {},
    badgeText: {},
  };

  switch (style) {
    case "active":
      styleObj = {
        badge: styles.badge,
        badgeText: styles.badgeText,
      };
      break;
    case "archived":
      styleObj = {
        badge: styles.badgeArchive,
        badgeText: styles.badgeTextArchive,
      };
      break;
  }

  return (
    <View style={styleObj.badge}>
      <Text style={styleObj.badgeText}>Идёт</Text>
    </View>
  );
}

const getStyles = (theme: Theme) =>
  StyleSheet.create({
    badge: {
      backgroundColor: theme.colors.badgeBackground,
      borderRadius: 4,
      paddingHorizontal: 8,
      paddingVertical: 2,
      marginLeft: 8,
    },
    badgeText: {
      fontSize: 11,
      color: theme.colors.accent,
    },

    badgeArchive: {
      backgroundColor: theme.colors.inputBackground,
    },
    badgeTextArchive: {
      color: theme.colors.textSecondary,
    },
  });
