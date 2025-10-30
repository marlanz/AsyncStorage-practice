import AsyncStorage from "@react-native-async-storage/async-storage";

export const FAVORITES_KEY = "FAVORITES_PRODUCTS";

export const getFavorites = async () => {
  const json = await AsyncStorage.getItem(FAVORITES_KEY);
  return json ? JSON.parse(json) : [];
};

export const toggleFavorite = async (product) => {
  const favorites = await getFavorites();
  const exists = favorites.find((x) => x.id === product.id);

  let updated;
  if (exists) {
    updated = favorites.filter((x) => x.id !== product.id);
  } else {
    updated = [...favorites, product];
  }

  await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  return updated;
};

export const isFavorite = (favorites, id) => {
  return favorites.some((x) => x.id === id);
};
