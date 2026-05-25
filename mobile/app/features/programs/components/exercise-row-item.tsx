import { Exercise } from "@/app/store/programStore";
import { Theme } from "@/themes/theme";
import { useTheme } from "@/themes/theme-context";
import Feather from "@expo/vector-icons/Feather";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

type Props = {
  id: string;
  name: string;
  tag: string;

  selected: boolean;

  onPress: () => void;
};

export function ExerciseRowItem({ name, tag, onPress, selected }: Props) {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  return (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <View style={styles.container}>
        <Text style={styles.nameLabel}>{name}</Text>
        <Text style={styles.tagLabel}>{tag}</Text>
      </View>

      <View style={[styles.addBtn, selected && styles.addBtnSelected]}>
        <Feather
          name={selected ? "check" : "plus"}
          size={14}
          color={selected ? theme.colors.success : theme.colors.accent}
        />
      </View>
    </TouchableOpacity>
  );
}

const getStyles = (theme: Theme) =>
  StyleSheet.create({
    button: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.lg,
      borderBottomWidth: 0.5,
      borderBottomColor: theme.colors.inputBackground,
    },
    container: {
      flex: 1,
    },
    nameLabel: {
      fontSize: theme.fontSize.body,
      color: theme.colors.textPrimary,
      marginBottom: 2,
    },
    tagLabel: {
      fontSize: 12,
      color: theme.colors.textSecondary,
    },
    addBtn: {},
    addBtnSelected: {},
  });
