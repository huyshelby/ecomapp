import React, { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    FlatList,
    Platform,
    RefreshControl,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from "react-native";
import CategoryList from "../../components/category/CategoryList";
import Header from "../../components/Header";
import ProductCard from "../../components/product/ProductCard";
import { useCart } from "../../hooks/useCart";
import { CategoryService } from "../../service/categoty/categoryService";
import { Product, ProductService } from "../../service/product/productService";
import { SearchService } from "../../service/search/searchService";

interface Category {
  categoryId: string | number;
  name: string;
  description?: string;
}

export default function HomeScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [scrollY] = useState(new Animated.Value(0));

  const { cart } = useCart();

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, [selectedCategory, page]);

  const fetchCategories = async () => {
    try {
      const response = await CategoryService.getAllCategories();
      setCategories([
        { categoryId: "all", name: "Tất cả" },
        ...response.result,
      ]);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      let response;

      if (selectedCategory === "all") {
        response = await ProductService.getAllProducts(page, 10);
        const responseData = response.result as { 
          content: Product[]; 
          totalPages: number;
        };
        
        setProducts(
          page === 0
            ? responseData.content
            : [...products, ...responseData.content]
        );
        setTotalPages(responseData.totalPages);
      } else {
        response = await ProductService.getProductsByCategory(
          Number(selectedCategory)
        );
        setProducts(response.result as Product[]);
        setTotalPages(1);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      try {
        setIsSearching(true);
        const response = await SearchService.searchProducts(query);
        setSearchResults(response.result as Product[]);
      } catch (error) {
        console.error("Error searching products:", error);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    } else {
      setSearchResults([]);
    }
  };

  const handleCategorySelect = (categoryId: string | number) => {
    setSelectedCategory(String(categoryId));
    setPage(0);
    setSearchQuery("");
    setSearchResults([]);
  };

  const handleLoadMore = () => {
    if (selectedCategory === "all" && page < totalPages - 1 && !searchQuery) {
      setPage(page + 1);
    }
  };

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setPage(0);
    fetchProducts();
  }, []);

  const renderFooter = () => {
    if (
      selectedCategory !== "all" ||
      loading ||
      page >= totalPages - 1 ||
      searchQuery
    )
      return null;
    return (
      <View style={styles.loadingMore}>
        <ActivityIndicator size="small" color="#FF7F33" />
      </View>
    );
  };

  const renderEmptyComponent = () => {
    if (loading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          {searchQuery
            ? "Không tìm thấy sản phẩm phù hợp"
            : "Không có sản phẩm nào"}
        </Text>
      </View>
    );
  };

  const currentData = searchQuery ? searchResults : products;
  const showCategoryList = !searchQuery;

  // Header animation
  const headerElevation = scrollY.interpolate({
    inputRange: [0, 50],
    outputRange: [0, 5],
    extrapolate: 'clamp',
  });

  if (loading && page === 0 && !isSearching) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <ActivityIndicator size="large" color="#FF7F33" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      <Animated.View style={[
        styles.headerContainer, 
        { 
          elevation: headerElevation,
          shadowOpacity: headerElevation.interpolate({
            inputRange: [0, 5],
            outputRange: [0, 0.15]
          })
        }
      ]}>
        <Header
          title="Trang chủ"
          showBackButton={false}
          showSearch={true}
          onSearch={handleSearch}
          searchQuery={searchQuery}
          cartCount={cart?.totalItems || 0}
        />
      </Animated.View>

      <Animated.ScrollView
        contentContainerStyle={styles.scrollViewContent}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={["#FF7F33"]}
            tintColor="#FF7F33"
          />
        }
      >
        <SafeAreaView style={styles.content}>
          {showCategoryList && (
            <View style={styles.categorySection}>
              <Text style={styles.sectionTitle}>Danh mục sản phẩm</Text>
              <CategoryList
                categories={categories}
                selectedCategory={selectedCategory}
                onSelectCategory={handleCategorySelect}
              />
            </View>
          )}

          <View style={styles.productsSection}>
            <Text style={styles.sectionTitle}>
              {searchQuery
                ? `Kết quả tìm kiếm cho "${searchQuery}"`
                : selectedCategory === "all"
                ? "Sản phẩm nổi bật"
                : categories.find((c) => c.categoryId === selectedCategory)?.name}
            </Text>

            {isSearching ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#FF7F33" />
              </View>
            ) : (
              <FlatList
                data={currentData}
                renderItem={({ item }) => <ProductCard product={item} />}
                keyExtractor={(item) => item.productId.toString()}
                numColumns={2}
                contentContainerStyle={styles.productsContainer}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={renderFooter}
                ListEmptyComponent={renderEmptyComponent}
                initialNumToRender={6}
                maxToRenderPerBatch={10}
                windowSize={10}
                removeClippedSubviews={true}
              />
            )}
          </View>
        </SafeAreaView>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  headerContainer: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    zIndex: 10,
    ...Platform.select({
      ios: {
        shadowOpacity: 0,
      },
      android: {
        elevation: 0,
      },
    }),
  },
  scrollViewContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
  },
  categorySection: {
    backgroundColor: "#FFFFFF",
    paddingTop: 8,
    marginBottom: 8,
  },
  productsSection: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: 8,
    marginTop: 8,
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  loadingMore: {
    paddingVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginHorizontal: 16,
    marginVertical: 12,
    color: "#333",
  },
  productsContainer: {
    paddingHorizontal: 8,
    paddingBottom: 16,
    minHeight: 200,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
});
