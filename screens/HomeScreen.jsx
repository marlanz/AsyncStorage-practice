import {
  View,
  Text,
  FlatList,
  Image,
  Pressable,
  Alert,
  TextInput,
} from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { BASE_URL } from "../constants";

const FAVORITES_KEY = "FAVORITES_PRODUCTS";

const HomeScreen = ({ navigation }) => {
  const [products, setProducts] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [brands, setBrands] = useState([]);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [searchText, setSearchText] = useState("");

  /** Load favorites from storage */
  const loadFavorites = async () => {
    try {
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      const favs = stored ? JSON.parse(stored) : [];
      setFavorites(favs);
    } catch (err) {
      console.log("Error loading favorites:", err);
    }
  };

  /** Check if a product is favorite */
  const isFavorite = (id) => favorites.some((item) => item.id === id);

  /** Add a product to favorites */
  const addFavorite = async (product) => {
    if (isFavorite(product.id)) return;

    try {
      const updated = [...favorites, product];
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
      setFavorites(updated);
      Alert.alert("Success", "Product added to favorites");
    } catch (err) {
      console.log("Error adding favorite:", err);
    }
  };

  /** Remove a product from favorites */
  const removeFavorite = async (productId) => {
    try {
      const updated = favorites.filter((item) => item.id !== productId);
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
      setFavorites(updated);
    } catch (err) {
      console.log("Error removing favorite:", err);
    }
  };

  /** Fetch products from API */
  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/products`);
      if (response.data) setProducts(response.data);
    } catch (err) {
      console.log("Error fetching products:", err);
    }
  };

  /** Extract unique brands whenever products change */
  useEffect(() => {
    const uniqueBrands = Array.from(new Set(products.map((p) => p.brand)));
    setBrands(uniqueBrands);
  }, [products]);

  /** Filtered products based on selected brand and search text */
  const filteredProducts = products.filter((p) => {
    const matchesBrand = selectedBrand ? p.brand === selectedBrand : true;
    const matchesSearch = p.artName
      .toLowerCase()
      .includes(searchText.toLowerCase());
    return matchesBrand && matchesSearch;
  });

  /** Format number to USD */
  const formatUSD = (value) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  /** Calculate product price after discount */
  const getProductPrice = (product) => {
    const price = product?.price ?? 0;
    if (!product?.limitedTimeDeal || product.limitedTimeDeal <= 0) {
      return formatUSD(price);
    }
    const discountAmount = price * product.limitedTimeDeal;
    return formatUSD(price - discountAmount);
  };

  /** Check if product has a limited time deal */
  const hasLimitedDeal = (product) => product?.limitedTimeDeal > 0;

  /** Navigate to product details */
  const handleNavigate = (id) => navigation.navigate("Details", { id });

  /** Load products and favorites on focus */
  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      loadFavorites();
      fetchProducts();
    });
    return unsubscribe;
  }, [navigation]);

  /** Render brand pills */
  const renderBrandPills = () => (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginVertical: 16,
      }}
    >
      {brands.map((brand) => (
        <Pressable
          key={brand}
          onPress={() =>
            setSelectedBrand((prev) => (prev === brand ? null : brand))
          }
          style={{
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 20,
            backgroundColor: selectedBrand === brand ? "#EB4F26" : "#E5E5E5",
          }}
        >
          <Text style={{ color: selectedBrand === brand ? "white" : "black" }}>
            {brand}
          </Text>
        </Pressable>
      ))}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: "white" }}>
      <SafeAreaView style={{ paddingHorizontal: 16, paddingTop: 24 }}>
        <Text style={{ fontSize: 22, fontWeight: 600 }}>
          Danh sách sản phẩm
        </Text>

        {/* Search bar */}
        <TextInput
          placeholder="Search by name..."
          value={searchText}
          onChangeText={setSearchText}
          style={{
            borderWidth: 1,
            borderColor: "#E5E5E5",
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 8,
            marginTop: 16,
          }}
        />

        {/* Brand filter pills */}
        {renderBrandPills()}

        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <Pressable
              style={{ display: "flex", gap: 12, flexDirection: "row" }}
              onPress={() => handleNavigate(item.id)}
            >
              <View>
                <Image
                  source={{ uri: item.image }}
                  style={{ width: 100, height: 100 }}
                  resizeMode="stretch"
                />
                {item.glassSurface && (
                  <Text
                    style={{
                      fontSize: 12,
                      paddingVertical: 3,
                      paddingHorizontal: 5,
                      backgroundColor: "#EB4F26",
                      color: "white",
                      fontWeight: 600,
                    }}
                  >
                    Glass surface
                  </Text>
                )}
              </View>

              <View style={{ flex: 1, justifyContent: "space-between" }}>
                <View>
                  <View
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      justifyContent: "space-between",
                      marginBottom: 4,
                    }}
                  >
                    <Text style={{ fontSize: 14, color: "#8D8D94" }}>
                      {item.brand}
                    </Text>
                    <View style={{ display: "flex", flexDirection: "row" }}>
                      {hasLimitedDeal(item) && (
                        <Text
                          style={{
                            fontSize: 12,
                            paddingVertical: 3,
                            paddingHorizontal: 5,
                            borderWidth: 1,
                            borderColor: "#EB4F26",
                            color: "#EB4F26",
                          }}
                        >
                          Sale off {item.limitedTimeDeal * 100}%
                        </Text>
                      )}
                    </View>
                  </View>

                  <Text style={{ fontSize: 16, fontWeight: 600 }}>
                    {item.artName}
                  </Text>
                </View>

                <View
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <View
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      gap: 8,
                      alignItems: "flex-end",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 18,
                        fontWeight: 600,
                        color: "#EB4F26",
                      }}
                    >
                      {getProductPrice(item)}
                    </Text>
                    {hasLimitedDeal(item) && (
                      <Text
                        style={{
                          fontSize: 14,
                          color: "#8D8D94",
                          textDecorationLine: "line-through",
                        }}
                      >
                        {formatUSD(item.price)}
                      </Text>
                    )}
                  </View>

                  <Pressable
                    onPress={() =>
                      isFavorite(item.id)
                        ? removeFavorite(item.id)
                        : addFavorite(item)
                    }
                  >
                    <Ionicons
                      name={isFavorite(item.id) ? "heart" : "heart-outline"}
                      size={24}
                      color={isFavorite(item.id) ? "red" : "black"}
                    />
                  </Pressable>
                </View>
              </View>
            </Pressable>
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
          contentContainerStyle={{ marginTop: 16, paddingBottom: 150 }}
        />
      </SafeAreaView>
    </View>
  );
};

export default HomeScreen;
