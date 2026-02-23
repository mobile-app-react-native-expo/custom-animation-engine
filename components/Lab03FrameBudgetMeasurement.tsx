import React, { useRef, useState } from "react";
import { PanResponder, Pressable, StyleSheet, Text, View } from "react-native";
import {
  Gesture,
  GestureDetector,
  ScrollView,
} from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

type Props = {
  onBack: () => void;
};

type Stress = "off" | "light" | "medium" | "heavy";

export default function Lab03FrameBudgetMeasurement({ onBack }: Props) {
  const [stress, setStress] = useState<Stress>("off");

  return (
    <ScrollView style={styles.container}>
      <Pressable onPress={onBack}>
        <Text style={styles.back}>‹ Back</Text>
      </Pressable>

      <Text style={styles.title}>Frame Budget Measurement</Text>
      <Text style={styles.subtitle}>
        Understand 16ms rendering constraints under gesture load.
      </Text>

      <JsGestureSection stress={stress} />
      <UiGestureSection stress={stress} />

      {/* Stress controls */}
      <View style={styles.pillsRow}>
        {(["off", "light", "medium", "heavy"] as const).map((s) => (
          <Pressable
            key={s}
            onPress={() => setStress(s)}
            style={[styles.pill, stress === s && styles.pillActive]}
          >
            <Text
              style={[styles.pillText, stress === s && styles.pillTextActive]}
            >
              {s.toUpperCase()}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.note}>
        Tip: turn on RN Performance Monitor and compare UI FPS vs JS FPS.
      </Text>
    </ScrollView>
  );
}

/* -------------------- 🔴 JS VERSION -------------------- */

function JsGestureSection({ stress }: { stress: Stress }) {
  const [position, setPosition] = useState(0);

  const renderCount = useRef(0);
  renderCount.current++;

  // frame-time approximation on JS side
  const lastMoveTs = useRef<number | null>(null);
  const maxDelta = useRef(0);
  const avgWindow = useRef<number[]>([]);
  const [avgDelta, setAvgDelta] = useState(0);

  const loadIters =
    stress === "light"
      ? 50_000
      : stress === "medium"
        ? 200_000
        : stress === "heavy"
          ? 500_000
          : 0;

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: () => true,

    onPanResponderMove: (_, gestureState) => {
      // update position (JS-driven = causes re-render)
      setPosition(gestureState.dx);

      // measure delta between move events (rough signal of lag / missed budget)
      const now = Date.now();
      if (lastMoveTs.current != null) {
        const dt = now - lastMoveTs.current;
        maxDelta.current = Math.max(maxDelta.current, dt);

        avgWindow.current.push(dt);
        if (avgWindow.current.length > 20) avgWindow.current.shift();

        const sum = avgWindow.current.reduce((a, b) => a + b, 0);
        setAvgDelta(Math.round(sum / avgWindow.current.length));
      }
      lastMoveTs.current = now;

      // apply stress (simulate heavy JS work during gesture)
      if (loadIters > 0) {
        for (let i = 0; i < loadIters; i++) {}
      }
    },

    onPanResponderRelease: () => {
      setPosition(0);

      // reset measurement window
      lastMoveTs.current = null;
      maxDelta.current = 0;
      avgWindow.current = [];
      setAvgDelta(0);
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
      <Text style={styles.metric}>JS Stress: {stress.toUpperCase()}</Text>
      <Text style={styles.metric}>Avg Δt (ms): {avgDelta}</Text>
      <Text style={styles.metric}>Max Δt (ms): {maxDelta.current}</Text>
    </View>
  );
}

/* -------------------- 🟢 UI VERSION -------------------- */

function UiGestureSection({ stress }: { stress: Stress }) {
  // note: stress does not affect this card directly.
  // stress is only to show "even if JS is heavy, UI-thread gesture stays smooth".
  const translateX = useSharedValue(0);

  // we only sync position to JS for display (not required for animation)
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

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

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
      <Text style={styles.metric}>Current Stress: {stress.toUpperCase()}</Text>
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
    marginTop: 2,
  },

  pillsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 6,
  },
  pill: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#1E2A3A",
    backgroundColor: "#0E1522",
  },
  pillActive: {
    backgroundColor: "#16243A",
    borderColor: "#2A4A78",
  },
  pillText: {
    color: "#A9B7D0",
    fontSize: 12,
    fontWeight: "700",
  },
  pillTextActive: {
    color: "white",
  },

  note: {
    color: "#5F7496",
    fontSize: 12,
    marginTop: 12,
  },
});
