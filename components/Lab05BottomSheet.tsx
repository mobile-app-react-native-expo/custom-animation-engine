import React, { useMemo, useState } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
    Extrapolation,
    interpolate,
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from "react-native-reanimated";

type Props = { onBack: () => void };

const { height: SCREEN_H } = Dimensions.get("window");

// Tuning
const SPRING = { damping: 18, stiffness: 220 };
const VELOCITY_SNAP = 1100; // px/s

function clamp(v: number, min: number, max: number) {
  "worklet";
  return Math.min(Math.max(v, min), max);
}

export default function Lab05BottomSheet({ onBack }: Props) {
  // Snap points as translateY values (distance from top)
  // Smaller translateY = more open
  const snaps = useMemo(() => {
    const open90 = SCREEN_H * 0.1; // 90% visible
    const mid55 = SCREEN_H * 0.45; // 55% visible
    const low25 = SCREEN_H * 0.75; // 25% visible
    const closed = SCREEN_H; // off-screen
    return { open90, mid55, low25, closed };
  }, []);

  const [status, setStatus] = useState<"CLOSED" | "LOW" | "MID" | "OPEN">(
    "CLOSED",
  );

  // UI-thread state
  const translateY = useSharedValue(snaps.closed);
  const startY = useSharedValue(snaps.closed);

  const snapTo = (dest: number, label: typeof status) => {
    runOnJS(setStatus)(label);
    translateY.value = withSpring(dest, SPRING);
  };

  const openLow = () => snapTo(snaps.low25, "LOW");
  const openMid = () => snapTo(snaps.mid55, "MID");
  const openFull = () => snapTo(snaps.open90, "OPEN");
  const close = () => snapTo(snaps.closed, "CLOSED");

  // Backdrop opacity based on openness
  const backdropStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateY.value,
      [snaps.closed, snaps.low25],
      [0, 0.45],
      Extrapolation.CLAMP,
    );
    return { opacity };
  });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  // Drag gesture on the sheet
  const pan = Gesture.Pan()
    .onBegin(() => {
      startY.value = translateY.value;
    })
    .onUpdate((e) => {
      const next = startY.value + e.translationY;
      translateY.value = clamp(next, snaps.open90, snaps.closed);
    })
    .onEnd((e) => {
      const y = translateY.value;

      // Velocity-driven decision (fast fling)
      if (Math.abs(e.velocityY) > VELOCITY_SNAP) {
        if (e.velocityY > 0) {
          // fling down
          if (y > snaps.mid55) snapTo(snaps.closed, "CLOSED");
          else snapTo(snaps.low25, "LOW");
        } else {
          // fling up
          if (y < snaps.mid55) snapTo(snaps.open90, "OPEN");
          else snapTo(snaps.mid55, "MID");
        }
        return;
      }

      // Otherwise pick nearest snap point by distance
      const candidates: [number, typeof status][] = [
        [snaps.open90, "OPEN"],
        [snaps.mid55, "MID"],
        [snaps.low25, "LOW"],
        [snaps.closed, "CLOSED"],
      ];

      let best = candidates[0];
      let bestDist = Math.abs(y - best[0]);

      for (let i = 1; i < candidates.length; i++) {
        const d = Math.abs(y - candidates[i][0]);
        if (d < bestDist) {
          best = candidates[i];
          bestDist = d;
        }
      }

      snapTo(best[0], best[1]);
    });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Lab05 — Production Bottom Sheet</Text>
      </View>

      <Text style={styles.subtitle}>
        Drag the sheet, try fast flings, and test snap points. This demonstrates
        velocity-based snapping + clamped UI-thread animations.
      </Text>

      <View style={styles.controls}>
        <Pressable style={styles.pill} onPress={openLow}>
          <Text style={styles.pillText}>Open 25%</Text>
        </Pressable>
        <Pressable style={styles.pill} onPress={openMid}>
          <Text style={styles.pillText}>Open 55%</Text>
        </Pressable>
        <Pressable style={styles.pill} onPress={openFull}>
          <Text style={styles.pillText}>Open 90%</Text>
        </Pressable>
        <Pressable style={[styles.pill, styles.pillDanger]} onPress={close}>
          <Text style={styles.pillText}>Close</Text>
        </Pressable>
      </View>

      <View style={styles.metrics}>
        <Text style={styles.metric}>Status: {status}</Text>
        <Text style={styles.metric}>Snaps: 25% / 55% / 90% + Closed</Text>
        <Text style={styles.metric}>
          Tip: Enable RN Performance Monitor and watch UI FPS while dragging.
        </Text>
      </View>

      {/* Backdrop */}
      <Animated.View
        pointerEvents="none"
        style={[styles.backdrop, backdropStyle]}
      />

      {/* Tap to close area (only useful when open) */}
      <Pressable
        style={[StyleSheet.absoluteFill, { zIndex: 2 }]} // ✅ below sheet (3), above backdrop (1)
        pointerEvents={status === "CLOSED" ? "none" : "auto"} // ✅ don't block when closed
        onPress={close}
      />

      {/* Bottom Sheet */}
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.sheet, sheetStyle]}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>Bottom Sheet</Text>
          <Text style={styles.sheetText}>
            ✅ Snap points{`\n`}✅ Velocity-based snap{`\n`}✅ Clamping{`\n`}✅
            Backdrop fade{`\n`}
            {`\n`}
            Next upgrade (hard mode): allow scroll inside the sheet +
            simultaneous gesture handling.
          </Text>
        </Animated.View>
      </GestureDetector>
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
  header: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  backBtn: { paddingVertical: 6, paddingHorizontal: 10, marginRight: 8 },
  backText: { color: "#8AA2C8", fontSize: 16, fontWeight: "700" },
  title: { color: "white", fontSize: 16, fontWeight: "800" },
  subtitle: {
    color: "#A9B7D0",
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },

  controls: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 10,
  },
  pill: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#1E2A3A",
    backgroundColor: "#0E1522",
  },
  pillDanger: { backgroundColor: "#25121A", borderColor: "#5A1E2B" },
  pillText: { color: "white", fontSize: 12, fontWeight: "800" },

  metrics: {
    backgroundColor: "#121826",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1E2A3A",
    padding: 12,
  },
  metric: { color: "#A9B7D0", fontSize: 12, marginTop: 2 },

  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "black",
    zIndex: 1,
  },

  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    height: SCREEN_H,
    top: 0,
    backgroundColor: "#121826",
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderWidth: 1,
    borderColor: "#1E2A3A",
    padding: 14,
    zIndex: 3,
  },
  handle: {
    width: 52,
    height: 6,
    borderRadius: 999,
    backgroundColor: "#334155",
    alignSelf: "center",
    marginBottom: 12,
  },
  sheetTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 8,
  },
  sheetText: { color: "#A9B7D0", fontSize: 13, lineHeight: 18 },
});
