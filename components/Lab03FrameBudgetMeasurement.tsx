import React, { useRef, useState } from "react";
import { PanResponder, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  useAnimatedReaction,
  runOnJS,
} from "react-native-reanimated";

import {
  Gesture,
  GestureDetector,
} from "react-native-gesture-handler";
import { blockJs } from "../utils/stress";

type Props = {
  onBack: () => void;
};

export default function Lab03FrameBudgetMeasurement({ onBack }: Props) {
  const [heavy, setHeavy] = useState(false);

  return (
    <View style={styles.container}>
      <Pressable onPress={onBack}>
        <Text style={styles.back}>‹ Back</Text>
      </Pressable>

      <Text style={styles.title}>Frame Budget Measurement</Text>
      <Text style={styles.subtitle}>
        Understand 16ms rendering constraints under gesture load.
      </Text>

      <JsGestureSection heavy={heavy} />
      <UiGestureSection heavy={heavy} />

      <Pressable
        style={styles.toggleBtn}
        onPress={() => {
          setHeavy((p) => !p);
          if (!heavy) blockJs(1500);
        }}
      >
        <Text style={styles.toggleText}>
          {heavy ? "Disable" : "Enable"} Heavy JS Load
        </Text>
      </Pressable>
    </View>
  );
}

/* -------------------- 🔴 JS VERSION -------------------- */

function JsGestureSection({ heavy }: { heavy: boolean }) {
  const [position, setPosition] = useState(0);
  const renderCount = useRef(0);
  renderCount.current++;

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gestureState) => {
      setPosition(gestureState.dx);
      if (heavy) {
        for (let i = 0; i < 200000; i++) {}
      }
    },
    onPanResponderRelease: () => {
      setPosition(0);
    },
  });

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>🔴 JS Gesture (State-driven)</Text>

      <View
        {...panResponder.panHandlers}
        style={[styles.card, { transform: [{ translateX: position }] }]}
      >
        <Text style={styles.cardText}>Drag Me</Text>
      </View>

      <Text style={styles.metric}>Position: {Math.round(position)}</Text>
      <Text style={styles.metric}>Render Count: {renderCount.current}</Text>
      <Text style={styles.metric}>JS Blocked: {heavy ? "YES" : "NO"}</Text>
    </View>
  );
}

/* -------------------- 🟢 UI VERSION -------------------- */

function UiGestureSection({ heavy }: { heavy: boolean }) {
  const translateX = useSharedValue(0);
  const [sharedPos, setSharedPos] = useState(0);
  const renderCount = useRef(0);
  renderCount.current++;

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

  useAnimatedReaction(
    () => translateX.value,
    (value) => {
      runOnJS(setSharedPos)(Math.round(value));
    },
  );

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>
        🟢 UI Gesture (SharedValue-driven)
      </Text>

      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.card, styles.green, animatedStyle]}>
          <Text style={styles.cardText}>Drag Me</Text>
        </Animated.View>
      </GestureDetector>

      <Text style={styles.metric}>Shared Position: {sharedPos}</Text>
      <Text style={styles.metric}>React Renders: {renderCount.current}</Text>
    </View>
  );
}

/* -------------------- STYLES -------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B0F14",
    padding: 16,
    paddingTop: 24,
  },
  back: {
    color: "#8AA2C8",
    marginBottom: 8,
  },
  title: {
    color: "white",
    fontSize: 20,
    fontWeight: "800",
  },
  subtitle: {
    color: "#A9B7D0",
    marginBottom: 20,
  },
  section: {
    backgroundColor: "#121826",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1E2A3A",
    padding: 14,
    marginBottom: 18,
  },
  sectionTitle: {
    color: "white",
    fontWeight: "700",
    marginBottom: 12,
  },
  card: {
    height: 90,
    borderRadius: 14,
    backgroundColor: "#EF4444",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  green: {
    backgroundColor: "#22C55E",
  },
  cardText: {
    color: "white",
    fontWeight: "800",
  },
  metric: {
    color: "#A9B7D0",
    fontSize: 13,
  },
  toggleBtn: {
    backgroundColor: "#2563EB",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  toggleText: {
    color: "white",
    fontWeight: "800",
  },
});
