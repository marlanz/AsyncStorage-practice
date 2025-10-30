import React, { useEffect, useLayoutEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  ActivityIndicator,
  Pressable,
  ScrollView,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { BASE_URL } from "../constants";
import { SafeAreaView } from "react-native-safe-area-context";
import { FAVORITES_KEY, getFavorites } from "../favorites";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function DetailsScreen({ route, navigation }) {
  const { id } = route.params;

  const [product, setProduct] = useState(null);

  const [favorites, setFavorites] = useState([]);

  const fetchProductDetail = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/products/${id}`);
      console.log(response.data);
      if (response.data) {
        setProduct(response.data);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const hasLimitedDeal = (product) => {
    return product?.limitedTimeDeal > 0;
  };

  const formatUSD = (value) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const parseDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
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

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= rating ? "star" : "star-outline"}
          size={14}
          color={i <= rating ? "#FD8200" : "#C0C0C0"}
        />
      );
    }
    return (
      <View
        className=""
        style={{ display: "flex", flexDirection: "row", gap: 2 }}
      >
        {stars}
      </View>
    );
  };

  const isFavorite = (id) => {
    return favorites.some((x) => x.id === id);
  };

  const addFavorite = async (product) => {
    if (isFavorite(product?.id)) {
      return;
    }
    try {
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      const existing = stored ? JSON.parse(stored) : [];

      // Avoid duplicates
      const exists = existing.some((x) => x.id === product.id);
      if (exists) return; // simply ignore second tap

      const updated = [...existing, product];
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
      setFavorites(updated);
      // console.log("successfully added: ".product?.artName);
      Alert.alert("Product added to favorite list successfully");
    } catch (error) {
      console.log("Error saving favorite: ", error);
    }
  };

  useEffect(() => {
    (async () => {
      const favs = await getFavorites();
      setFavorites(favs);
    })();
    fetchProductDetail();
  }, [id]);

  return (
    <>
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "white",
        }}
      >
        <SafeAreaView>
          <ScrollView style={{ flex: 1, backgroundColor: "#fff" }}>
            {/* Header */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                padding: 16,
              }}
            >
              <Pressable
                onPress={() => navigation.goBack()}
                style={{ marginRight: 12 }}
              >
                <Ionicons name="arrow-back" size={26} />
              </Pressable>

              <Text style={{ flex: 1, fontSize: 20, fontWeight: "600" }}>
                Product Details
              </Text>

              <Pressable onPress={() => addFavorite(product)}>
                <Ionicons
                  name={isFavorite(product?.id) ? "heart" : "heart-outline"}
                  size={24}
                  color={isFavorite(product?.id) ? "red" : "black"}
                />
              </Pressable>
            </View>

            {/* Product Image */}
            <Image
              source={{ uri: product?.image }}
              style={{ width: "100%", height: 260, borderRadius: 8 }}
              resizeMode="cover"
            />

            {/* Info */}
            <View style={{ padding: 16 }}>
              <View
                style={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginBottom: 4,
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 16, color: "#8D8D94" }}>
                  Brand {product?.brand}
                </Text>
                {product?.glassSurface && (
                  <Text
                    style={{
                      fontSize: 14,
                      paddingVertical: 3,
                      paddingHorizontal: 5,
                      backgroundColor: "#EB4F26",
                      color: "white",
                      display: "inline-block",
                      fontWeight: 600,
                    }}
                  >
                    Glass surface
                  </Text>
                )}
              </View>
              <Text
                style={{ fontSize: 24, fontWeight: "700", marginBottom: 6 }}
              >
                {product?.artName}
              </Text>
              <Text style={{ fontSize: 16, lineHeight: 22, color: "#555" }}>
                {product?.description}
              </Text>

              {/* price section */}
              <View
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginTop: 16,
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
                      fontSize: 24,
                      fontWeight: 600,
                      color: "#EB4F26",
                    }}
                  >
                    {getProductPrice(product)}
                  </Text>
                  {hasLimitedDeal(product) && (
                    <Text
                      style={{
                        fontSize: 16,
                        color: "#8D8D94",
                        textDecorationLine: "line-through",
                      }}
                    >
                      {formatUSD(product.price)}
                    </Text>
                  )}
                </View>
                {hasLimitedDeal(product) && (
                  <Text
                    style={{
                      fontSize: 14,
                      paddingVertical: 3,
                      paddingHorizontal: 5,
                      borderWidth: 1,
                      borderColor: "#EB4F26",
                      color: "#EB4F26",
                    }}
                  >
                    Sale off {product.limitedTimeDeal * 100}%
                  </Text>
                )}
              </View>

              {/* comment section */}
              <View style={{ marginTop: 24 }}>
                <Text style={{ fontSize: 16, fontWeight: 600 }}>
                  Bài đánh giá
                </Text>
                <View
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                    marginTop: 16,
                  }}
                >
                  {product?.feedbacks.map((fb, index) => (
                    <View className="review-info flex-1" key={index}>
                      <View
                        className="header justify-between flex-row"
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          flexDirection: "row",
                        }}
                      >
                        <View
                          className="flex-col gap-1"
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 1,
                          }}
                        >
                          <Text
                            className="text-base font-msr-sbold"
                            style={{ fontSize: 16, fontWeight: 60 }}
                          >
                            {fb?.author}
                          </Text>
                          <View
                            className="flex-row gap-3 items-center"
                            style={{
                              display: "flex",
                              flexDirection: "row",
                              gap: 3,
                              alignItems: "center",
                            }}
                          >
                            <Text> {renderStars(fb?.rating)}</Text>
                            <Text className="text-sm text-gray-100 font-msr-medium">
                              {parseDate(fb?.date)}
                            </Text>
                          </View>
                        </View>
                      </View>
                      <Text
                        numberOfLines={3}
                        className="text-base font-msr-medium mt-2"
                      >
                        {fb.comment}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </View>
    </>
  );
}
