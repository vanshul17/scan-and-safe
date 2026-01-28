import React, { useEffect, useState } from "react";
import { View, StyleSheet, Image, ScrollView } from "react-native";
import { Text, ActivityIndicator, Button, Card } from "react-native-paper";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { analyzeIngredients, isProteinPowder } from "../utils/ingredientCheck";

export default function ResultScreen({ route, navigation }) {
  const { barcode } = route.params;
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState(null);
  const [ingredients, setIngredients] = useState(null);
  const [proteinInfo, setProteinInfo] = useState(null);

  useEffect(() => {
    fetchProductData();
  }, []);

  const fetchProductData = async () => {
    try {
      const url = `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`;
      const response = await axios.get(url);

      if (response.data.status === 0) {
        setLoading(false);
        setProduct(null);
        return;
      }

      const p = response.data.product;
      setProduct(p);

      const ingredientText = p.ingredients_text || "";
      setIngredients(analyzeIngredients(ingredientText));

      if (isProteinPowder(p)) {
        processProteinPowder(p);
      }
    } catch (err) {
      console.log("API ERROR:", err);
    }

    setLoading(false);
  };

  // Convert per 100g macros → scoop macros (default 30g)
  const convertToScoop = (value100g, scoop = 30) => {
    if (!value100g) return 0;
    return +(value100g * (scoop / 100)).toFixed(1);
  };

  const calculateHealthScore = (protein, carbs, fat, sugars) => {
    let score = protein * 3 - carbs * 1.5 - sugars * 2 - fat * 1;
    if (score > 100) score = 100;
    if (score < 0) score = 0;
    return Math.round(score);
  };

  const determineGoal = (protein, carbs, fat) => {
    if (protein > 20 && carbs < 5) return "Fat Loss";
    if (protein > 20 && carbs >= 5 && carbs <= 15) return "Lean Bulk";
    if (protein > 20 && carbs > 15) return "Muscle Gain";
    return "General Fitness";
  };

  const processProteinPowder = (p) => {
    const n = p.nutriments || {};

    let scoopSize = 30;
    if (p.serving_size) {
      const match = p.serving_size.match(/(\d+)\s*g/i);
      if (match) scoopSize = parseInt(match[1]);
    }

    const protein = convertToScoop(n.proteins_100g, scoopSize);
    const carbs = convertToScoop(n.carbohydrates_100g, scoopSize);
    const fat = convertToScoop(n.fat_100g, scoopSize);
    const sugars = convertToScoop(n.sugars_100g, scoopSize);
    const calories = convertToScoop(n["energy-kcal_100g"], scoopSize);

    const score = calculateHealthScore(protein, carbs, fat, sugars);
    const goal = determineGoal(protein, carbs, fat);

    setProteinInfo({
      scoopSize,
      protein,
      carbs,
      fat,
      sugars,
      calories,
      score,
      goal,
    });
  };

  // Save scanned product to history
  const saveToHistory = async () => {
    try {
      const entry = {
        barcode,
        name: product?.product_name || "Unknown Item",
        date: new Date().toLocaleString(),
        proteinInfo: proteinInfo || null,
      };

      const existing = await AsyncStorage.getItem("scanHistory");
      const history = existing ? JSON.parse(existing) : [];

      history.push(entry);
      await AsyncStorage.setItem("scanHistory", JSON.stringify(history));

      alert("Saved to history!");
    } catch (error) {
      console.log("History save error:", error);
    }
  };

  if (loading) {
    return <ActivityIndicator size="large" style={{ marginTop: 80 }} />;
  }

  if (!product) {
    return (
      <View style={styles.center}>
        <Text>No product found for barcode: {barcode}</Text>

        <Button
          mode="contained"
          onPress={() => navigation.navigate("ManualEntry")}
          style={{ marginTop: 20 }}
        >
          Enter Manually
        </Button>
      </View>
    );
  }

  const isProtein = isProteinPowder(product);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text variant="headlineSmall" style={styles.title}>
        {product.product_name || "Unknown Product"}
      </Text>

      {product.image_url && (
        <Image source={{ uri: product.image_url }} style={styles.image} />
      )}

      {/* PROTEIN POWDER MODE */}
      {isProtein && proteinInfo && (
        <Card style={styles.card}>
          <Card.Title title="Protein Powder Analysis" />
          <Card.Content>
            <Text style={styles.section}>Scoop Size: {proteinInfo.scoopSize}g</Text>
            <Text>Protein: {proteinInfo.protein}g</Text>
            <Text>Carbs: {proteinInfo.carbs}g</Text>
            <Text>Fat: {proteinInfo.fat}g</Text>
            <Text>Sugars: {proteinInfo.sugars}g</Text>
            <Text>Calories: {proteinInfo.calories} kcal</Text>

            <Text style={styles.section}>Health Score: {proteinInfo.score}/100</Text>
            <Text style={styles.section}>Best For: {proteinInfo.goal}</Text>
          </Card.Content>
        </Card>
      )}

      {/* INGREDIENT ANALYSIS */}
      <Card style={styles.card}>
        <Card.Title title="Ingredient Analysis" />
        <Card.Content>
          {ingredients && (
            <>
              <Text style={styles.sectionTitle}>❌ Harmful:</Text>
              {ingredients.bad.length ? (
                ingredients.bad.map((i, idx) => (
                  <Text key={idx} style={styles.badText}>• {i}</Text>
                ))
              ) : (
                <Text>None detected.</Text>
              )}

              <Text style={styles.sectionTitle}>⚠️ Caution:</Text>
              {ingredients.caution.length ? (
                ingredients.caution.map((i, idx) => (
                  <Text key={idx} style={styles.cautionText}>• {i}</Text>
                ))
              ) : (
                <Text>None detected.</Text>
              )}

              <Text style={styles.sectionTitle}>💚 Good Ingredients:</Text>
              {ingredients.good.length ? (
                ingredients.good.map((i, idx) => (
                  <Text key={idx} style={styles.goodText}>• {i}</Text>
                ))
              ) : (
                <Text>None detected.</Text>
              )}

              <Text style={styles.sectionTitle}>Other Ingredients:</Text>
              {ingredients.other.map((i, idx) => (
                <Text key={idx}>• {i}</Text>
              ))}
            </>
          )}
        </Card.Content>
      </Card>

      {/* Save Button */}
      <Button
        mode="contained"
        style={styles.button}
        onPress={saveToHistory}
      >
        Save to History
      </Button>

      {/* Manual Entry Button (only for non-protein foods) */}
      {!isProtein && (
        <Button
          mode="contained"
          onPress={() => navigation.navigate("ManualEntry")}
          style={{ marginTop: 20 }}
        >
          Enter Manually
        </Button>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { textAlign: "center", marginBottom: 15 },
  image: {
    width: "100%",
    height: 240,
    resizeMode: "contain",
    marginBottom: 15,
  },
  card: { marginVertical: 10 },
  section: { marginTop: 10, fontWeight: "bold" },
  sectionTitle: { marginTop: 15, fontWeight: "bold" },
  badText: { color: "red" },
  cautionText: { color: "#e6b800" },
  goodText: { color: "green" },
  button: { marginTop: 20 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
});
