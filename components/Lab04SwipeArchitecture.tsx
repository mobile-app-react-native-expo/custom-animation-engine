import React, { useRef, useState } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
    interpolate,
    runOnJS,
    useAnimatedReaction,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from "react-native-reanimated";

type Props = { onBack: () => void };

type Decision = "NONE" | "SNAP_BACK" | "SWIPE_LEFT" | "SWIPE_RIGHT";

const { width: SCREEN_W } = Dimensions.get("window");
const CARD_W = Math.min(340, SCREEN_W - 32);
const SWIPE_OUT_X = SCREEN_W * 1.2;

const DIST_THRESHOLD = 0.28; // % of screen width
const VELOCITY_THRESHOLD = 900; // px/s

export default function Lab04SwipeArchitecture({ onBack }: Props) {
  // JS state is only for displaying final numbers (not driving animation)
  const [distance, setDistance] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [decision, setDecision] = useState<Decision>("NONE");

  const renders = useRef(0);
  renders.current++;

  const tx = useSharedValue(0);

  // Optional: mirror some values to JS just for display (NOT required for animation)
  useAnimatedReaction(
    () => tx.value,
    (v) => {
      runOnJS(setDistance)(Math.round(v));
    },
  );

  const animatedStyle = useAnimatedStyle(() => {
    // rotate slightly as you drag
    const rotate = interpolate(
      tx.value,
      [-SCREEN_W, 0, SCREEN_W],
      [-12, 0, 12],
    );
    // fade a bit as you swipe out
    const opacity = interpolate(
      Math.abs(tx.value),
      [0, SCREEN_W * 0.6],
      [1, 0.85],
    );

    return {
      transform: [{ translateX: tx.value }, { rotate: `${rotate}deg` }],
      opacity,
    };
  });

  const snapBack = () => {
    setDecision("SNAP_BACK");
    tx.value = withSpring(0, { damping: 16, stiffness: 180 });
  };

  const swipeOut = (dir: "LEFT" | "RIGHT") => {
    setDecision(dir === "LEFT" ? "SWIPE_LEFT" : "SWIPE_RIGHT");
    const target = dir === "LEFT" ? -SWIPE_OUT_X : SWIPE_OUT_X;

    tx.value = withTiming(target, { duration: 220 }, (finished) => {
      if (finished) {
        // reset for repeat testing
        tx.value = 0;
        runOnJS(setDecision)("NONE");
        runOnJS(setVelocity)(0);
        runOnJS(setDistance)(0);
      }
    });
  };

  const gesture = Gesture.Pan()
    .onBegin(() => {
      // reset visible metrics
      runOnJS(setDecision)("NONE");
    })
    .onUpdate((e) => {
      // UI-thread: update frame state
      tx.value = e.translationX;

      // We only mirror velocity to JS for display; you could remove this for max perf.
      runOnJS(setVelocity)(Math.round(e.velocityX));
    })
    .onEnd((e) => {
      const distRatio = Math.abs(tx.value) / SCREEN_W;
      const fast = Math.abs(e.velocityX) > VELOCITY_THRESHOLD;
      const far = distRatio > DIST_THRESHOLD;

      if (fast || far) {
        if (e.velocityX < 0 || tx.value < 0) {
          runOnJS(swipeOut)("LEFT");
        } else {
          runOnJS(swipeOut)("RIGHT");
        }
      } else {
        runOnJS(snapBack)();
      }
    });

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Pressable onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Lab04 — Swipe Architecture</Text>
      </View>

      <Text style={styles.subtitle}>
        UI-thread swipe with distance + velocity thresholds. JS only receives
        the final decision.
      </Text>

      <View style={styles.stage}>
        <GestureDetector gesture={gesture}>
          <Animated.View style={[styles.card, animatedStyle]}>
            <Text style={styles.cardTitle}>Swipe Me</Text>
            <Text style={styles.cardHint}>Try slow drag, then fast flick.</Text>
          </Animated.View>
        </GestureDetector>
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Metrics (JS display only)</Text>
        <Text style={styles.metric}>Decision: {decision}</Text>
        <Text style={styles.metric}>Distance (px): {distance}</Text>
        <Text style={styles.metric}>VelocityX (px/s): {velocity}</Text>
        <Text style={styles.metric}>React renders: {renders.current}</Text>

        <Text style={styles.note}>
          The card movement is not driven by React state. React renders should
          stay low during drags.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B0F14",
    padding: 16,
    paddingTop: 24,
  },
  topRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  backBtn: { paddingVertical: 6, paddingHorizontal: 10, marginRight: 8 },
  backText: { color: "#8AA2C8", fontSize: 16, fontWeight: "700" },
  title: { color: "white", fontSize: 16, fontWeight: "800" },
  subtitle: {
    color: "#A9B7D0",
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 16,
  },

  stage: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1E2A3A",
    backgroundColor: "#0E1522",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },

  card: {
    width: CARD_W,
    height: 180,
    borderRadius: 18,
    backgroundColor: "#121826",
    borderWidth: 1,
    borderColor: "#1E2A3A",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  cardTitle: {
    color: "white",
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 8,
  },
  cardHint: { color: "#A9B7D0", fontSize: 13 },

  panel: {
    marginTop: 14,
    backgroundColor: "#121826",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1E2A3A",
    padding: 14,
  },
  panelTitle: { color: "white", fontWeight: "800", marginBottom: 10 },
  metric: { color: "#A9B7D0", fontSize: 13, marginTop: 2 },
  note: { color: "#5F7496", fontSize: 12, marginTop: 10, lineHeight: 16 },
});
