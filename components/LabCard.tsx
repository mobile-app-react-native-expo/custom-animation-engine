import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  title: string;
  description: string;
  onPress: () => void;
};

export default function LabCard({ title, description, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.row}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.chevron}>›</Text>
      </View>
      <Text style={styles.desc}>{description}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#121826",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#1E2A3A",
    marginBottom: 12,
  },
  pressed: { opacity: 0.85 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { color: "white", fontSize: 16, fontWeight: "700" },
  chevron: { color: "#8AA2C8", fontSize: 24, marginLeft: 12 },
  desc: { color: "#A9B7D0", marginTop: 6, fontSize: 13, lineHeight: 18 },
});
