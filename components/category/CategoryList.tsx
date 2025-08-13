import React, { useRef } from "react";
import {
    Dimensions,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";

interface CategoryListProps {
  categories: {
    categoryId: string | number;
    name: string;
    description?: string;
  }[];
  selectedCategory: string | number;
  onSelectCategory: (categoryId: string | number) => void;
}

const { width } = Dimensions.get("window");
const ITEM_WIDTH = width * 0.3;
const ITEM_PADDING = 12;
const ITEM_MARGIN = 8;

const CategoryList: React.FC<CategoryListProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
}) => {
  const scrollViewRef = useRef<ScrollView>(null);

  // Scroll to the selected category
  const scrollToSelected = (index: number) => {
    if (scrollViewRef.current) {
      const xOffset = index * (ITEM_WIDTH + ITEM_MARGIN);
      scrollViewRef.current.scrollTo({ x: xOffset - width / 3, animated: true });
    }
  };

  const handleCategoryPress = (categoryId: string | number, index: number) => {
    onSelectCategory(categoryId);
    scrollToSelected(index);
  };

  return (
    <View style={styles.wrapper}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.container}
        decelerationRate="fast"
        snapToInterval={ITEM_WIDTH + ITEM_MARGIN}
        snapToAlignment="center"
        pagingEnabled={false}
      >
        {categories.map((category, index) => {
          const isSelected = selectedCategory === category.categoryId;

          return (
            <TouchableOpacity
              key={category.categoryId}
              style={[
                styles.categoryItem,
                isSelected && styles.selectedCategory,
                {
                  shadowColor: isSelected ? "#FF7F33" : "#000",
                  width: ITEM_WIDTH,
                },
              ]}
              onPress={() => handleCategoryPress(category.categoryId, index)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.categoryName,
                  isSelected && styles.selectedCategoryName,
                ]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {category.name}
              </Text>
              {isSelected && <View style={styles.activeIndicator} />}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#F0F0F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    zIndex: 1,
  },
  container: {
    paddingHorizontal: 16,
    paddingBottom: 4,
    alignItems: "center",
  },
  categoryItem: {
    minWidth: ITEM_WIDTH,
    paddingHorizontal: ITEM_PADDING,
    paddingVertical: 12,
    backgroundColor: "#F8F8F8",
    borderRadius: 24,
    marginHorizontal: ITEM_MARGIN / 2,
    justifyContent: "center",
    alignItems: "center",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#F0F0F0",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  selectedCategory: {
    backgroundColor: "#FF7F33",
    borderColor: "#FF7F33",
    shadowOpacity: 0.3,
    shadowRadius: 6,
    ...Platform.select({
      ios: {
        shadowColor: "#FF7F33",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  categoryName: {
    color: "#555",
    fontWeight: "600",
    fontSize: 14,
    textAlign: "center",
  },
  selectedCategoryName: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  activeIndicator: {
    position: "absolute",
    bottom: -8,
    width: 24,
    height: 3,
    backgroundColor: "#FF7F33",
    borderRadius: 2,
  },
});

export default CategoryList;
