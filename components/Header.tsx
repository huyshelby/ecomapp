import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { router } from "expo-router";
import React, { useState } from "react";
import {
    Animated,
    Dimensions,
    Image,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { useCart } from "../hooks/useCart";
import { useUser } from "../hooks/useUser"; // Thêm import này

interface HeaderProps {
  title?: string;
  showBackButton?: boolean;
  showCart?: boolean;
  showSearch?: boolean;
  showAvatar?: boolean;
  onSearch?: (query: string) => void;
  searchQuery?: string;
  cartCount?: number;
}

const { width } = Dimensions.get('window');

const Header: React.FC<HeaderProps> = ({
  title = "",
  showBackButton = false,
  showCart = true,
  showSearch = true,
  showAvatar = true,
  onSearch,
  searchQuery: externalSearchQuery,
  cartCount,
}) => {
  const navigation = useNavigation<any>();
  const { cart } = useCart();
  const { user } = useUser(); // Sử dụng useUser thay vì useAuth
  const [searchVisible, setSearchVisible] = useState(false);
  const [localSearchQuery, setLocalSearchQuery] = useState(externalSearchQuery || "");
  const [searchAnimation] = useState(new Animated.Value(0));
  const primaryColor = "#FF7F33";
  const backgroundColor = "#FFFFFF";
  const textColor = "#333333";

  const handleSearchPress = () => {
    if (searchVisible && localSearchQuery.trim()) {
      handleSearchSubmit();
    } else {
      setSearchVisible(!searchVisible);
      Animated.timing(searchAnimation, {
        toValue: searchVisible ? 0 : 1,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  };

  const handleSearchSubmit = () => {
    if (localSearchQuery.trim()) {
      if (onSearch) {
        onSearch(localSearchQuery);
      } else {
        navigation.navigate("SearchResults", { query: localSearchQuery.trim() });
      }
      setLocalSearchQuery("");
    }
  };

  const handleClearSearch = () => {
    setLocalSearchQuery("");
    if (onSearch) {
      onSearch("");
    }
  };

  const handleCartPress = () => {
    router.push("/(tabs)/cart");
  };

  const handleProfilePress = () => {
    router.push("/(tabs)/profile");
  };

  // Hàm render avatar hoặc placeholder
  const renderAvatar = () => {
    if (user?.avatar) {
      return (
        <Image
          source={{ uri: user.avatar }}
          style={styles.avatar}
          resizeMode="cover"
        />
      );
    }
    return (
      <View style={styles.avatarPlaceholder}>
        <Ionicons name="person" size={20} color={primaryColor} />
      </View>
    );
  };

  const searchInputWidth = searchAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width - 120],
  });

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={styles.leftSection}>
        {showBackButton ? (
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            testID="back-button"
          >
            <Ionicons name="arrow-back" size={24} color={primaryColor} />
          </TouchableOpacity>
        ) : showAvatar ? (
          <TouchableOpacity onPress={handleProfilePress} style={styles.avatarButton}>
            {renderAvatar()}
          </TouchableOpacity>
        ) : (
          <View style={styles.placeholder} />
        )}
      </View>

      <View style={styles.centerSection}>
        {searchVisible ? (
          <Animated.View style={[styles.searchContainer, { width: searchInputWidth }]}>
            <Ionicons name="search" size={18} color="#999" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              value={localSearchQuery}
              onChangeText={setLocalSearchQuery}
              placeholder="Tìm kiếm sản phẩm..."
              placeholderTextColor="#999"
              autoFocus
              onSubmitEditing={handleSearchSubmit}
              returnKeyType="search"
            />
            {localSearchQuery.length > 0 && (
              <TouchableOpacity onPress={handleClearSearch} style={styles.clearButton}>
                <Ionicons name="close-circle" size={18} color="#999" />
              </TouchableOpacity>
            )}
          </Animated.View>
        ) : (
          <Text
            style={[styles.title, { color: textColor }]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {title}
          </Text>
        )}
      </View>

      <View style={styles.rightSection}>
        {showSearch && (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={handleSearchPress}
            testID="search-button"
          >
            <Ionicons
              name={searchVisible ? "checkmark" : "search"}
              size={24}
              color={primaryColor}
            />
          </TouchableOpacity>
        )}

        {showCart && (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={handleCartPress}
            testID="cart-button"
          >
            <Ionicons name="cart" size={24} color={primaryColor} />
            {(cartCount || cart.totalItems) > 0 && (
              <View
                style={[styles.cartBadge, { backgroundColor: primaryColor }]}
              >
                <Text style={styles.cartBadgeText}>
                  {(cartCount || cart.totalItems) > 9 ? "9+" : (cartCount || cart.totalItems)}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E0E0E0",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    height: 60,
    zIndex: 10,
  },
  leftSection: {
    width: 40,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  centerSection: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    height: "100%",
  },
  rightSection: {
    width: 80,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    maxWidth: "100%",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    borderRadius: 20,
    paddingHorizontal: 12,
    height: 40,
    width: "100%",
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 16,
    color: "#333",
    padding: 0,
  },
  clearButton: {
    padding: 4,
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255, 127, 51, 0.1)",
  },
  iconButton: {
    padding: 8,
    marginLeft: 8,
    position: "relative",
    borderRadius: 20,
    backgroundColor: "rgba(255, 127, 51, 0.1)",
  },
  cartBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  cartBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
    textAlign: "center",
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  avatarPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  avatarButton: {
    padding: 2,
    borderRadius: 20,
  },
  placeholder: {
    width: 36,
    height: 36,
  },
});

export default Header;
