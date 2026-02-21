import React, { useState } from "react";
import { PanResponder, Pressable, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from "react-native-reanimated";

type Props = {
  onBack: () => void;
};

export default function Lab02GestureLatency({ onBack }: Props) {
  return (
    <View style={styles.container}>
      <Pressable onPress={onBack}>
        <Text style={styles.back}>‹ Back</Text>
      </Pressable>

      <Text style={styles.title}>Lab02 — Gesture Latency</Text>
      <Text style={styles.subtitle}>
        Drag both cards and feel the difference.
      </Text>

      <Text style={styles.label}>🔴 JS Gesture (PanResponder)</Text>
      <JsGestureCard />

      <Text style={styles.label}>🟢 UI Thread Gesture (Reanimated)</Text>
      <UiGestureCard />
    </View>
  );
}


// 🔴 BAD VERSION — JS THREAD
function JsGestureCard() {
  const [translateX, setTranslateX] = useState(0);

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gestureState) => {
      setTranslateX(gestureState.dx); // this triggers React re-render
    },
    onPanResponderRelease: () => {
      setTranslateX(0);
    },
  });

  return (
    <View
      {...panResponder.panHandlers}
      style={[styles.card, { transform: [{ translateX }] }]}
    >
      <Text style={styles.cardText}>JS Gesture</Text>
    </View>
  );
}


// 🟢 GOOD VERSION — UI THREAD
function UiGestureCard() {
  const translateX = useSharedValue(0);

  const gesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
    })
    .onEnd(() => {
      translateX.value = withSpring(0);
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.card, styles.greenCard, animatedStyle]}>
        <Text style={styles.cardText}>UI Thread Gesture</Text>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B0F14",
    padding: 16,
    paddingTop: 24,
  },
  back: {
    color: "#8AA2C8",
    fontSize: 16,
    marginBottom: 10,
  },
  title: {
    color: "white",
    fontSize: 18,
    fontWeight: "800",
  },
  subtitle: {
    color: "#A9B7D0",
    marginBottom: 20,
  },
  label: {
    color: "white",
    marginBottom: 8,
    fontWeight: "700",
  },
  card: {
    height: 100,
    borderRadius: 16,
    backgroundColor: "#EF4444",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  greenCard: {
    backgroundColor: "#22C55E",
  },
  cardText: {
    color: "white",
    fontWeight: "800",
    fontSize: 16,
  },
});
