import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useContext,
} from "react";
import FilterBar from "../filterBar";
import styles from "./productsContent.module.scss";
import GridWrapper from "../gridWrapper";
import ProductCard from "../cards/productCard";
import { ComponentMapping } from "@utils/cms/config";
import { generateUniqueId } from "@utils/helpers/uniqueId";
import Button from "../button";
import {
  addProductToWishlist,
  getProductListing,
  getWishlist,
  removeProductFromWishlist,
  setFilters,
} from "@utils/sfcc-connector/dataService";
import Typography from "../typography";
import Loader from "../loader";
import ScrollToTop from "../scrollToTop";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { plpContentTexts } from "@utils/data/english-arabic-static-data";
import { LanguageContext } from "@contexts/languageContext";
import { useSession } from "next-auth/react";

const PlpContent = ({ productGridContent, products, isSearchPage = false }) => {
  const { data: session } = useSession();
  const userSession = session?.user;
  const [getProducts, setProducts] = useState(products || []);
  const [filters, setFiltersState] = useState(null);
  const [displayedProducts, setDisplayedProducts] = useState(getProducts?.hits);
  const [currentIndex, setCurrentIndex] = useState(24);
  const [isAllLoaded, setIsAllLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [filterOptions, setFilterOptions] = useState([]);
  const productsRef = useRef(null);
  const categoryId = getProducts?.selectedRefinements?.cgid || "";

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const lastRequestRef = useRef("");
  const isRequestPendingRef = useRef(false);

  const { language } = useContext(LanguageContext);
  const texts = plpContentTexts[language];

  const customerId = userSession?.customerId;
  const access_token = userSession?.accessToken;

  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const loadMoreProducts = () => {
    const currentScrollPos = window.scrollY;
    const nextIndex = currentIndex + 24;

    if (filters) {
      const currentPage = (nextIndex / 24).toString();
      fetchFilteredProducts(filters, currentPage, false);
    } else {
      fetchAllProductsByCategoryId(nextIndex, false);
    }

    window.scrollTo({
      top: currentScrollPos,
      behavior: "smooth",
    });
  };

  const updateUrlWithFilters = useCallback(
    (newFilters) => {
      const params = new URLSearchParams();

      Object.entries(newFilters).forEach(([key, value]) => {
        if (Array.isArray(value) && value.length > 0) {
          params.set(key, value.join(","));
        } else if (value && !Array.isArray(value)) {
          params.set(key, value as string);
        }
      });

      const queryString = params.toString();
      window.history.replaceState(
        { filters: newFilters },
        "",
        `${pathname}${queryString ? `?${queryString}` : ""}`
      );
    },
    [pathname]
  );

  const fetchFilteredProducts = async (
    selectedFilters,
    currentPage = "1",
    shouldUpdateUrl = true
  ) => {
    const requestSignature = JSON.stringify({ selectedFilters, currentPage });

    if (isRequestPendingRef.current || isLoading) return;

    isRequestPendingRef.current = true;
    setIsLoading(true);

    let updatedSelectedFilters = selectedFilters;

    if (shouldUpdateUrl && currentPage === "1") {
      updateUrlWithFilters(updatedSelectedFilters);
    }

    try {
      if (Object.keys(updatedSelectedFilters).length === 0) {
        await fetchAllProductsByCategoryId(24, true);
        setFiltersState(null);
        return;
      }

      const { sortOption, ...otherFilters } = updatedSelectedFilters;
      const initialFilterLoad = currentPage === "1";

      lastRequestRef.current = requestSignature;

      if (!categoryId && !isSearchPage) return;

      const res = await setFilters({
        method: "GET",
        ...(isSearchPage ? {} : { categoryId }),
        filters: otherFilters,
        sort: "availability",
        currentPage,
      });

      if (res && res.hits) {
        const updatedProducts = initialFilterLoad
          ? res.hits.slice(0, 24)
          : [...displayedProducts, ...res.hits];

        const allProductsLoaded = updatedProducts.length >= res.total;

        setDisplayedProducts(updatedProducts);

        if (initialFilterLoad) {
          setProducts(res);
          setFilterOptions(res.refinements);
        }

        setCurrentIndex(updatedProducts.length);
        setIsAllLoaded(allProductsLoaded);
        setFiltersState(updatedSelectedFilters);
      } else {
        setDisplayedProducts([]);
        setIsAllLoaded(true);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      setDisplayedProducts([]);
      setIsAllLoaded(true);
      router.push("/500");
    } finally {
      isRequestPendingRef.current = false;
      setIsLoading(false);
    }
  };

  const handleFilterChange = useCallback(
    (newFilters) => {
      // TODO: delete if not needed and anything related/repeated
      if (isRequestPendingRef.current || isLoading) return;
      fetchFilteredProducts(newFilters, "1", true);
    },
    [isLoading]
  );

  useEffect(() => {
    if (isRequestPendingRef.current || isLoading || isSearchPage) return;

    const params = Object.fromEntries(searchParams.entries());

    const hasRealFilterParams = Object.keys(params).some(
      (key) => key !== "q" && key !== "search" && key !== "phrase"
    );
    if (!hasRealFilterParams) return;

    if (Object.keys(params).length > 0 && !filters) {
      const urlFilters = Object.entries(params).reduce((acc, [key, value]) => {
        acc[key] = value.includes(",") ? value.split(",") : [value];
        return acc;
      }, {});

      fetchFilteredProducts(urlFilters, "1", false);
    }
  }, [searchParams, filters]);

  const fetchAllProductsByCategoryId = async (
    currentProductCount = 24,
    resetProducts
  ) => {
    setIsLoading(true);

    const newProducts = await getProductListing({
      categoryId: categoryId,
      method: "POST",
      currentPage: currentProductCount / 24,
      sort: "availability",
    });

    if (!newProducts) {
      return null;
    }

    const allProductsLoaded =
      newProducts.total == displayedProducts.length + newProducts.hits.length;

    if (resetProducts) {
      setProducts(newProducts);
      setDisplayedProducts(newProducts.hits);
      setFiltersState(null);
    } else {
      if (!newProducts?.hits?.length) return;
      setDisplayedProducts((restProducts) => [
        ...restProducts,
        ...newProducts.hits,
      ]);
    }

    setCurrentIndex(currentProductCount);
    setIsAllLoaded(allProductsLoaded);
    setIsLoading(false);
  };

  useEffect(() => {
    if (getProducts?.hits?.length > 0) {
      setDisplayedProducts(getProducts.hits);
    }
  }, [getProducts]);

  const PRODUCT_INFO_TEXT = texts?.productInfoText(
    displayedProducts?.length,
    getProducts?.total
  );

  useEffect(() => {
    // ---- GUEST USER: do NOT fetch anything ----
    if (!customerId || !access_token) {
      const stored = JSON.parse(localStorage.getItem("wishlist") || "[]");
      setWishlistIds(stored);
      return; // ✔️ Stop here, no API call
    }
  
    // ---- LOGGED-IN USER ----
    const loadWishlist = async () => {
      setWishlistLoading(true);
  
      try {
        const wishlist = await getWishlist({
          customerId,
          access_token,
          method: "GET"
        });
  
        const firstList = wishlist?.response?.data?.[0];
  
        const items =
          firstList?.customerProductListItems ||
          firstList?.items ||
          firstList?.productItems ||
          [];
  
        const ids = items.map(i => i.productId);
  
        // Sync localStorage
        localStorage.setItem("wishlist", JSON.stringify(ids));
        setWishlistIds(ids);
  
      } catch (error) {
        console.error("Wishlist fetch failed:", error);
  
        // fallback to localStorage if failed
        const stored = JSON.parse(localStorage.getItem("wishlist") || "[]");
        setWishlistIds(stored);
  
      } finally {
        setWishlistLoading(false);
      }
    };
  
    loadWishlist();
  }, [customerId, access_token]);

  const toggleWishlist = async (productId: string) => {
    // ---------- GUEST USER ----------
    if (!customerId || !access_token) {
      // Redirect to auth page
      router.push("/auth");
      return;
    }
  
    // ---------- LOGGED-IN USER ----------
    setWishlistLoading(true);
  
    try {
      let updated: string[] = [];
  
      if (wishlistIds.includes(productId)) {
        await removeProductFromWishlist({
          customerId,
          access_token,
          method: "DELETE",
          productId,
        });
  
        updated = wishlistIds.filter((id) => id !== productId);
      } else {
        await addProductToWishlist({
          customerId,
          access_token,
          method: "POST",
          productId,
        });
  
        updated = [...wishlistIds, productId];
      }
  
      setWishlistIds(updated);
      localStorage.setItem("wishlist", JSON.stringify(updated));
    } catch (error) {
      console.error("Error toggling wishlist:", error);
    } finally {
      setWishlistLoading(false);
    }
  };
  

  return (
    <div ref={productsRef}>
      <div className={styles.container}>
        <FilterBar
          filters={filters || {}}
          onFilterChange={handleFilterChange}
          totalProducts={getProducts?.total}
          categoryId={categoryId}
          setFilterOptions={setFilterOptions}
          filterOptions={filterOptions}
          resetProducts={fetchAllProductsByCategoryId}
        />

        {displayedProducts?.length > 0 ? (
          <>
            <GridWrapper>
              {displayedProducts.map((item, ind) => (
                <ProductCard
                  key={generateUniqueId()}
                  item={{ ...item, tempId: ind + 1 }}
                  hasCarousel
                  isWishlisted={wishlistIds.includes(item.productId)}
                  onToggleWishlist={toggleWishlist}
                />
              ))}
              {productGridContent?.length > 0 &&
                productGridContent?.map((item) => {
                  const Component =
                    ComponentMapping[item?.component?._meta?.schema];
                  return (
                    <div
                      className={styles.contentComponent}
                      style={{ order: item?.position?.slice(-1) }}
                      key={generateUniqueId()}
                    >
                      <Component {...item.component} />
                    </div>
                  );
                })}
            </GridWrapper>
            <div className={styles.bottom}>
              <div className={styles.productInfo}>{PRODUCT_INFO_TEXT}</div>
              {!isAllLoaded && (
                <Button
                  title={texts?.loadMoreText}
                  type="solid metallic"
                  disabled={isAllLoaded}
                  clickHandler={loadMoreProducts}
                />
              )}
            </div>
          </>
        ) : (
          <Typography align="center" variant="h4" className={styles.noProducts}>
            {texts?.noProductsFoundText}
          </Typography>
        )}

        {(isLoading || wishlistLoading) && <Loader />}
      </div>
      <ScrollToTop />
    </div>
  );
};

export default PlpContent;
