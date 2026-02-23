import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import LabCard from "../components/LabCard";
import Lab01JsThreadJank from "./Lab01JsThreadJank";
import Lab02GestureLatency from "./Lab02GestureLatency";
import Lab03FrameBudgetMeasurement from "./Lab03FrameBudgetMeasurement";
import Lab04SwipeArchitecture from "./Lab04SwipeArchitecture";
import Lab05BottomSheet from "./Lab05BottomSheet";
type Screen = "home" | "lab01" | "lab02" | "lab03" | "lab04" | "lab05";

export default function HomeScreenComp() {
  const [screen, setScreen] = useState<Screen>("home");

  if (screen === "lab01") {
    return <Lab01JsThreadJank onBack={() => setScreen("home")} />;
  }
  if (screen === "lab02") {
    return <Lab02GestureLatency onBack={() => setScreen("home")} />;
  }

  if (screen === "lab03") {
    return <Lab03FrameBudgetMeasurement onBack={() => setScreen("home")} />;
  }
  if (screen === "lab04") {
    return <Lab04SwipeArchitecture onBack={() => setScreen("home")} />;
  }
  if (screen === "lab05") {
    return <Lab05BottomSheet onBack={() => setScreen("home")} />;
  }
  return (
    <View style={styles.container}>
      <Text style={styles.h1}>Custom Animation Engine</Text>
      <Text style={styles.p}>
        This repo is a lab. Each screen proves a real performance principle.
      </Text>

      <LabCard
        title="Lab01 — JS Thread Jank Demo"
        description="UI-thread animation vs JS-thread work. Block JS intentionally and observe what freezes."
        onPress={() => setScreen("lab01")}
      />
      <LabCard
        title="Lab02 — Gesture Latency Comparison"
        description="JS-driven gesture vs UI-thread gesture."
        onPress={() => setScreen("lab02")}
      />
      <LabCard
        title="Lab03 — Frame Budget Measurement"
        description="Measure render count, frame timing, and JS load impact during gestures."
        onPress={() => setScreen("lab03")}
      />
      <LabCard
        title="Lab04 — Swipe Architecture"
        description="Production swipe: thresholds + velocity + UI-thread animations."
        onPress={() => setScreen("lab04")}
      />
      <LabCard
        title="Lab05 — Production Bottom Sheet"
        description="Snap points + velocity snapping + backdrop (UI-thread)."
        onPress={() => setScreen("lab05")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingTop: 24,
    backgroundColor: "#0B0F14",
  },
  h1: { color: "white", fontSize: 22, fontWeight: "800", marginBottom: 8 },
  p: { color: "#A9B7D0", fontSize: 13, lineHeight: 18, marginBottom: 16 },
  footer: { color: "#5F7496", fontSize: 12, marginTop: 16 },
});
