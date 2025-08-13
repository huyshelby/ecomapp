import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
    Animated,
    Dimensions,
    Image,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { Product } from "../../service/product/productService";

interface ProductCardProps {
  product: Product;
}

const { width } = Dimensions.get("window");
const CARD_WIDTH = width / 2 - 24; // 2 cards per row with 16px padding
const IMAGE_HEIGHT = CARD_WIDTH * 0.9; // Giữ tỉ lệ ảnh vuông

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const discountPercentage = Math.round(
    ((product.price - product.salePrice) / product.price) * 100
  );
  
  const [scaleAnim] = useState(new Animated.Value(1));
  const [shadowOpacity] = useState(new Animated.Value(0.1));
  
  const handlePressIn = () => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0.97,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(shadowOpacity, {
        toValue: 0.25,
        duration: 150,
        useNativeDriver: Platform.OS === 'ios',
      })
    ]).start();
  };
  
  const handlePressOut = () => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(shadowOpacity, {
        toValue: 0.1,
        duration: 200,
        useNativeDriver: Platform.OS === 'ios',
      })
    ]).start();
  };

  const dynamicShadowStyle = Platform.OS === 'ios' ? {
    shadowOpacity: shadowOpacity,
  } : {};

  return (
    <Animated.View
      style={[
        styles.cardWrapper,
        { transform: [{ scale: scaleAnim }] },
        dynamicShadowStyle
      ]}
    >
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/product/${product.productId}`)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
      >
        {/* Image container */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: product.imageUrl }}
            style={styles.image}
            resizeMode="cover"
          />
          {discountPercentage > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountBadgeText}>-{discountPercentage}%</Text>
            </View>
          )}
        </View>

        {/* Product info */}
        <View style={styles.infoContainer}>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>

          <View style={styles.priceContainer}>
            <Text style={styles.salePrice}>
              {product.salePrice.toLocaleString()}đ
            </Text>
            
            {product.price > product.salePrice && (
              <Text style={styles.originalPrice}>
                {product.price.toLocaleString()}đ
              </Text>
            )}
          </View>

          {/* Rating */}
          {product.rating && (
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={14} color="#FFC120" />
              <Text style={styles.ratingText}>{product.rating.toFixed(1)}</Text>
              {product.sold && (
                <Text style={styles.soldText}>| Đã bán {product.sold}</Text>
              )}
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    width: CARD_WIDTH,
    margin: 8,
    borderRadius: 12,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  card: {
    width: "100%",
    backgroundColor: "#FFF",
    borderRadius: 12,
    overflow: "hidden",
  },
  imageContainer: {
    width: "100%",
    height: IMAGE_HEIGHT,
    backgroundColor: "#F5F5F5",
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  discountBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "#FF3B30",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  discountBadgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
  },
  infoContainer: {
    padding: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
    height: 44,
    lineHeight: 22,
  },
  priceContainer: {
    marginBottom: 8,
  },
  salePrice: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FF7F33",
    marginBottom: 4,
  },
  originalPrice: {
    fontSize: 13,
    color: "#999",
    textDecorationLine: "line-through",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    fontSize: 12,
    color: "#FF7F33",
    marginLeft: 4,
    fontWeight: "500",
  },
  soldText: {
    fontSize: 12,
    color: "#999",
    marginLeft: 4,
  },
});

export default ProductCard;
