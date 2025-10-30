import { View, Text, FlatList, Image, Pressable, Alert } from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

const FAVORITES_KEY = "FAVORITES_PRODUCTS";

const FavoriteScreen = ({ navigation }) => {
  const [favorites, setFavorites] = useState([]);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  const getFavorites = async () => {
    const json = await AsyncStorage.getItem(FAVORITES_KEY);
    return json ? JSON.parse(json) : [];
  };

  const loadFavorites = async () => {
    const favs = await getFavorites();
    setFavorites(favs);
  };

  const handleNavigate = (id) => {
    if (selectMode) return; // prevent navigation while selecting
    navigation.navigate("Details", { id });
  };

  // Single Delete
  const removeFavorite = async (id) => {
    try {
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      const existing = stored ? JSON.parse(stored) : [];

      const updated = existing.filter((item) => item.id !== id);

      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
      setFavorites(updated);

      Alert.alert("Removed", "Item removed from favorites");
    } catch (error) {
      console.log("Error removing favorite:", error);
    }
  };

  // Toggle select mode button
  const toggleSelectMode = () => {
    setSelectMode(!selectMode);
    setSelectedIds([]);
  };

  // Tick/untick items
  const toggleSelectItem = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Delete multiple
  const removeManyFavorites = async () => {
    try {
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      const existing = stored ? JSON.parse(stored) : [];

      const updated = existing.filter((item) => !selectedIds.includes(item.id));
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));

      setFavorites(updated);
      setSelectMode(false);
      setSelectedIds([]);

      Alert.alert("Deleted", "Selected items removed");
    } catch (err) {
      console.log("Error deleting many:", err);
    }
  };

  useEffect(() => {
    const unsub = navigation.addListener("focus", loadFavorites);
    return unsub;
  }, [navigation]);

  const formatUSD = (value) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const getProductPrice = (product) => {
    const price = product?.price ?? 0;
    if (!product?.limitedTimeDeal || product.limitedTimeDeal <= 0) {
      return formatUSD(price);
    }
    const discountAmount = price * product.limitedTimeDeal;
    const finalPrice = price - discountAmount;
    return formatUSD(finalPrice);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "white" }}>
      <SafeAreaView style={{ paddingHorizontal: 16, paddingTop: 24 }}>
        {/* Header row */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 22, fontWeight: 600 }}>
            Danh sách yêu thích
          </Text>

          {favorites.length > 0 && (
            <Pressable
              onPress={selectMode ? removeManyFavorites : toggleSelectMode}
            >
              <Text style={{ color: "#EB4F26", fontWeight: 600 }}>
                {selectMode ? `Xóa (${selectedIds.length})` : "Chọn nhiều"}
              </Text>
            </Pressable>
          )}
        </View>

        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            >
              {/* Product card */}
              <Pressable
                style={{ flex: 1 }}
                onPress={() => handleNavigate(item.id)}
              >
                <View style={{ flexDirection: "row", gap: 12 }}>
                  <Image
                    source={{ uri: item.image }}
                    style={{ width: 100, height: 100 }}
                    resizeMode="stretch"
                  />
                  <View style={{ flex: 1, justifyContent: "space-between" }}>
                    <Text style={{ fontSize: 14, color: "#8D8D94" }}>
                      {item.brand}
                    </Text>
                    <Text style={{ fontSize: 16, fontWeight: 600 }}>
                      {item.artName}
                    </Text>
                    <Text
                      style={{
                        fontSize: 18,
                        fontWeight: 600,
                        color: "#EB4F26",
                      }}
                    >
                      {getProductPrice(item)}
                    </Text>
                  </View>
                </View>
              </Pressable>

              {/* Select box OR trash */}
              <Pressable
                onPress={() => {
                  selectMode
                    ? toggleSelectItem(item.id)
                    : removeFavorite(item.id);
                }}
              >
                {selectMode ? (
                  selectedIds.includes(item.id) ? (
                    <Ionicons name="checkbox" size={24} color="#EB4F26" />
                  ) : (
                    <Ionicons name="square-outline" size={24} color="#8D8D94" />
                  )
                ) : (
                  <Ionicons name="trash" size={22} color="#EB4F26" />
                )}
              </Pressable>
            </View>
          )}
          ItemSeparatorComponent={() => (
            <View
              style={{
                height: 1,
                backgroundColor: "#E5E5E5",
                marginVertical: 20,
              }}
            />
          )}
          contentContainerStyle={{ marginTop: 16, paddingBottom: 40 }}
          ListEmptyComponent={() => {
            return (
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{ fontSize: 18, fontWeight: 500, marginBottom: 6 }}
                >
                  No favorites yet
                </Text>
                <Text style={{ color: "#8D8D94" }}>
                  Add items from Home screen
                </Text>
              </View>
            );
          }}
        />
      </SafeAreaView>
    </View>
  );
};

export default FavoriteScreen;
