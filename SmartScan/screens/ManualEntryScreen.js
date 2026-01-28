import React, { useState } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { TextInput, Button, Card, Text } from "react-native-paper";
import { analyzeIngredients } from "../utils/ingredientCheck";

export default function ManualEntryScreen({ navigation }) {
  const [servingSize, setServingSize] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [calories, setCalories] = useState("");
  const [ingredients, setIngredients] = useState("");

  const [analysis, setAnalysis] = useState(null);
  const [score, setScore] = useState(null);
  const [goal, setGoal] = useState(null);

  const calculateHealthScore = (p, c, f) => {
    let score = p * 3 - c * 1.5 - f * 1;
    if (score > 100) score = 100;
    if (score < 0) score = 0;
    return Math.round(score);
  };

  const determineGoal = (p, c, f) => {
    if (p > 20 && c < 5 && f < 4) return "Fat Loss";
    if (p > 20 && c > 5 && c < 15) return "Lean Bulk";
    if (p > 20 && c >= 15) return "Muscle Gain";
    return "General Fitness";
  };

  const onAnalyze = () => {
    if (!protein || !carbs || !fat || !calories || !ingredients) {
      alert("Please fill out all fields.");
      return;
    }

    const ingAnalysis = analyzeIngredients(ingredients);
    setAnalysis(ingAnalysis);

    const scoreValue = calculateHealthScore(
      parseFloat(protein),
      parseFloat(carbs),
      parseFloat(fat)
    );
    setScore(scoreValue);

    const suggestedGoal = determineGoal(
      parseFloat(protein),
      parseFloat(carbs),
      parseFloat(fat)
    );
    setGoal(suggestedGoal);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text variant="headlineMedium" style={styles.title}>
        Manual Protein Analysis
      </Text>

      <TextInput
        label="Serving Size (g)"
        mode="outlined"
        value={servingSize}
        onChangeText={setServingSize}
        style={styles.input}
      />

      <TextInput
        label="Protein (g)"
        mode="outlined"
        value={protein}
        keyboardType="numeric"
        onChangeText={setProtein}
        style={styles.input}
      />

      <TextInput
        label="Carbs (g)"
        mode="outlined"
        value={carbs}
        keyboardType="numeric"
        onChangeText={setCarbs}
        style={styles.input}
      />

      <TextInput
        label="Fat (g)"
        mode="outlined"
        value={fat}
        keyboardType="numeric"
        onChangeText={setFat}
        style={styles.input}
      />

      <TextInput
        label="Calories"
        mode="outlined"
        value={calories}
        keyboardType="numeric"
        onChangeText={setCalories}
        style={styles.input}
      />

      <TextInput
        label="Ingredients (comma separated)"
        mode="outlined"
        value={ingredients}
        onChangeText={setIngredients}
        multiline
        style={styles.input}
      />

      <Button mode="contained" onPress={onAnalyze} style={styles.button}>
        Analyze Protein Powder
      </Button>

      {analysis && (
        <Card style={styles.card}>
          <Card.Title title="Protein Powder Results" />
          <Card.Content>
            <Text style={styles.section}>Health Score: {score}/100</Text>
            <Text style={styles.section}>Best For: {goal}</Text>

            <Text style={styles.sectionTitle}>❌ Harmful:</Text>
            {analysis.bad.length > 0 ? (
              analysis.bad.map((i, idx) => (
                <Text key={idx} style={styles.badText}>• {i}</Text>
              ))
            ) : (
              <Text>None detected.</Text>
            )}

            <Text style={styles.sectionTitle}>⚠️ Caution:</Text>
            {analysis.caution.length > 0 ? (
              analysis.caution.map((i, idx) => (
                <Text key={idx} style={styles.cautionText}>• {i}</Text>
              ))
            ) : (
              <Text>None detected.</Text>
            )}

            <Text style={styles.sectionTitle}>💚 Good Ingredients:</Text>
            {analysis.good.length > 0 ? (
              analysis.good.map((i, idx) => (
                <Text key={idx} style={styles.goodText}>• {i}</Text>
              ))
            ) : (
              <Text>None detected.</Text>
            )}

            <Text style={styles.sectionTitle}>Other Ingredients:</Text>
            {analysis.other.map((i, idx) => (
              <Text key={idx}>• {i}</Text>
            ))}
          </Card.Content>
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { textAlign: "center", marginBottom: 20, fontWeight: "bold" },
  input: { marginVertical: 8 },
  button: { marginVertical: 20 },
  card: { marginTop: 20, paddingBottom: 20 },
  section: { marginTop: 10, fontWeight: "bold" },
  sectionTitle: { marginTop: 15, fontWeight: "bold" },
  badText: { color: "red" },
  cautionText: { color: "#d4a017" },
  goodText: { color: "green" },
});
