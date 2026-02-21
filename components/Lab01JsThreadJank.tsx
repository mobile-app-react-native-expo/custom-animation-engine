import React, { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from "react-native-reanimated";
import { blockJs } from "../utils/stress";

type Props = { onBack: () => void };

export default function Lab01JsThreadJank({ onBack }: Props) {
  // UI-thread animation (Reanimated)
  const x = useSharedValue(0);

  useEffect(() => {
    x.value = withRepeat(
      withTiming(220, { duration: 900, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
  }, [x]);

  const ballStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }],
  }));

  
  const [tick, setTick] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setTick((t) => t + 1);
    }, 100);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const [blockedMs, setBlockedMs] = useState(500);

  const jsBarWidth = useMemo(() => {
    // This is JS-driven, it depends on React state re-renders
    // When JS blocks, this bar stops updating
    return (tick % 30) * 8; // 0..232
  }, [tick]);

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Pressable onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Lab01 — JS Thread Jank</Text>
      </View>

      <Text style={styles.explain}>
        Press “Block JS”. The moving ball (UI-thread) should stay smooth. The
        JS-driven counter/bar will freeze during the block.
      </Text>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>UI-thread animation (Reanimated)</Text>
        <View style={styles.track}>
          <Animated.View style={[styles.ball, ballStyle]} />
        </View>
        <Text style={styles.hint}>
          Ball keeps moving even if JS is blocked.
        </Text>
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>JS-thread updates (React state)</Text>
        <Text style={styles.counter}>Tick: {tick}</Text>
        <View style={styles.jsBarBg}>
          <View style={[styles.jsBarFill, { width: jsBarWidth }]} />
        </View>
        <Text style={styles.hint}>
          Counter + bar freeze while JS is blocked.
        </Text>
      </View>

      <View style={styles.controls}>
        <View style={styles.row}>
          {[200, 500, 1200].map((ms) => (
            <Pressable
              key={ms}
              onPress={() => setBlockedMs(ms)}
              style={[styles.pill, blockedMs === ms && styles.pillActive]}
            >
              <Text
                style={[
                  styles.pillText,
                  blockedMs === ms && styles.pillTextActive,
                ]}
              >
                {ms}ms
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={() => blockJs(blockedMs)}
          style={({ pressed }) => [
            styles.blockBtn,
            pressed && { opacity: 0.9 },
          ]}
        >
          <Text style={styles.blockText}>Block JS for {blockedMs}ms</Text>
        </Pressable>
      </View>

      <Text style={styles.note}>
        Tip: enable RN Performance Monitor (Dev Menu) and watch FPS + JS FPS.
      </Text>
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

  explain: { color: "#A9B7D0", fontSize: 13, lineHeight: 18, marginBottom: 14 },

  panel: {
    backgroundColor: "#121826",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#1E2A3A",
    marginBottom: 12,
  },
  panelTitle: {
    color: "white",
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 10,
  },

  track: {
    height: 52,
    borderRadius: 14,
    backgroundColor: "#0E1522",
    borderWidth: 1,
    borderColor: "#1E2A3A",
    overflow: "hidden",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  ball: {
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundColor: "#5EEAD4",
  },
  hint: { color: "#5F7496", fontSize: 12, marginTop: 8 },

  counter: {
    color: "white",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 10,
  },
  jsBarBg: {
    height: 12,
    borderRadius: 999,
    backgroundColor: "#0E1522",
    borderWidth: 1,
    borderColor: "#1E2A3A",
    overflow: "hidden",
  },
  jsBarFill: { height: "100%", borderRadius: 999, backgroundColor: "#60A5FA" },

  controls: { marginTop: 6 },
  row: { flexDirection: "row", gap: 8, marginBottom: 10 },
  pill: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#1E2A3A",
    backgroundColor: "#0E1522",
  },
  pillActive: { backgroundColor: "#16243A", borderColor: "#2A4A78" },
  pillText: { color: "#A9B7D0", fontSize: 12, fontWeight: "700" },
  pillTextActive: { color: "white" },

  blockBtn: {
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
  },
  blockText: { color: "white", fontWeight: "800" },

  note: { color: "#5F7496", fontSize: 12, marginTop: 12 },
});
