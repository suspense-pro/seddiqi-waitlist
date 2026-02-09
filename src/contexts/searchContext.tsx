import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
} from "react";
import { SearchContextType } from "@utils/models/search";
import {
  getSearchResults,
  getContentSearch,
  getSearchSuggestions,
  getProducts,
  getCategory,
} from "@utils/sfcc-connector/dataService";
import debounce from "lodash/debounce";
import { LanguageContext } from "./languageContext";
import { createAppContext } from "./appContext";
import { fetchAllAmplienceContent } from "@utils/cms/amplience";

// 1. Create Context
export const SearchContext = createContext<SearchContextType | undefined>(
  undefined
);
export const useSearchContext = () => {
  const context = useContext(SearchContext);
  if (!context)
    throw new Error("SearchContext must be used within the SearchProvider");
  return context;
};

// 2. Define Tabs
export const ACTIVE_TABS = {
  WATCHES: "watches",
  STORIES: "stories",
  JEWELLERY: "jewellery",
};

// 3. Provider
export const SearchProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { country, language } = useContext(LanguageContext);

  const [state, setState] = useState({
    inputSearchTerm: "",
    activeTab: ACTIVE_TABS.WATCHES,
    popularBrands: { watches: [], jewellery: [] },
    popularSearches: { watches: [], jewellery: [] },
    productSuggestions: { watches: [], jewellery: [] },
    recommendedProductSuggestions: [],
    recommendationResults: { watches: [], jewellery: [] },
    categoriesResults: { watches: [], jewellery: [] },
    storiesResults: [],
    noResults: false,
    categorySuggestions: [],
    productResults: [],
    isSearchOpen: false,
    isError: false,
    isLoading: false,
    isSearchResultLoading: false,
  });

  const updateState = (
    updates:
      | Partial<typeof state>
      | ((prev: typeof state) => Partial<typeof state>)
  ) => {
    setState((prev) => {
      const newUpdates =
        typeof updates === "function" ? updates(prev) : updates;
      return { ...prev, ...newUpdates };
    });
  };

  const makeDebouncedSearch = useRef<(term: string) => void>();

  function resolveGroup(name: string) {
    const n = (name || "").toLowerCase();
    if (n.includes("watch") || n.includes("clock") || n.includes("rolex")) {
      return "watches";
    }
    return "jewellery";
  }

  // 4. Search Results Fetcher
  const fetchSearchResults = useCallback(
    async (searchTerm: string, tab: string) => {
      try {
        updateState({ isSearchResultLoading: true, noResults: false });

        const safeTerm = (searchTerm || "").trim();
        if (safeTerm.length < 2) {
          updateState({
            recommendationResults: { watches: [], jewellery: [] },
          });
          return;
        }

        const response = await getSearchResults({
          method: "GET",
          query: searchTerm || state.inputSearchTerm,
          categoryId: "",
          limit: "6",
        });

        if (response.response?.hits?.length) {
          const recommendedSearchResults = await getSearchSuggestions({
            method: "GET",
            query: searchTerm,
          });

          const suggestedPhrases =
            recommendedSearchResults?.response?.productSuggestions?.suggestedPhrases
              ?.slice(0, 4)
              .map((s: any) => ({
                phrase: s.phrase,
                exactMatch: s.exactMatch,
              })) || [];

          const categoryNames =
            recommendedSearchResults?.response?.categorySuggestions?.categories?.map(
              (c) => ({
                name: c.name,
                parentCategoryName: c.parentCategoryName ?? "",
              })
            ) || [];

          const groupedProducts =
            recommendedSearchResults?.response?.productSuggestions?.products?.reduce(
              (acc, product) => {
                const bucket = resolveGroup(product.category);
                acc[bucket].push(product);
                return acc;
              },
              { watches: [], jewellery: [] } as Record<string, any[]>
            ) || { watches: [], jewellery: [] };

          const groupedCategories = categoryNames.reduce(
            (acc, data) => {
              const lower = data.parentCategoryName.toLowerCase();
              if (
                lower?.includes("watch") ||
                lower?.includes("clock") ||
                lower?.includes("rolex")
              ) {
                acc.watches.push(data.name);
              } else {
                acc.jewellery.push(data.name);
              }
              return acc;
            },
            { watches: [], jewellery: [] } as Record<string, string[]>
          );

          const adjustedRecommendations = { ...groupedProducts };

          Object.entries(adjustedRecommendations).forEach(([key, arr]) => {
            if (Array.isArray(arr)) {
              adjustedRecommendations[key] = arr.filter(
                (item) => item !== null && item !== ""
              );
            }
          });

          updateState((prev) => ({
            recommendationResults: {
              ...prev.recommendationResults,
              ...adjustedRecommendations,
            },
            categoriesResults: {
              ...prev.categoriesResults,
              ...groupedCategories,
            },
            productSuggestions: {
              ...prev.productSuggestions,
              suggestedPhrases,
            },
            noResults: false,
            isSearchResultLoading: false,
          }));
        } else {
          updateState({ noResults: true, isSearchResultLoading: false });
        }
      } catch (error) {
        console.error("Error fetching search results:", error);
        updateState({
          isSearchResultLoading: false,
          noResults: true,
        });
      }
    },
    [state.inputSearchTerm]
  );

  // 5. Stories
  const fetchStoriesResults = useCallback(
    async (searchTerm?: string) => {
      try {
        const response = await getContentSearch({
          method: "POST",
          query: searchTerm || state.inputSearchTerm,
        });
        const stories =
          response.response?.flatMap((story) => story || []) || [];

        if (searchTerm || state.inputSearchTerm) {
          updateState((prev) => ({
            storiesResults: stories,
            recommendationResults: { ...prev.recommendationResults, stories },
          }));
        } else {
          updateState((prev) => ({
            storiesResults: stories,
            recommendationResults: {
              ...prev.recommendationResults,
              stories: [],
            },
          }));
        }
      } catch (error) {
        console.error("Error fetching stories:", error);
      }
    },
    [state.inputSearchTerm]
  );

  // 6.   Setup debounced function
  useEffect(() => {
    const debouncedFn = debounce((term: string) => {
      fetchSearchResults(term, state.activeTab);
      fetchStoriesResults(term);
    }, 500);

    makeDebouncedSearch.current = debouncedFn;

    return () => debouncedFn.cancel();
  }, [fetchSearchResults, fetchStoriesResults, state.activeTab]);

  // 7. Trigger search on input
  useEffect(() => {
    const term = state.inputSearchTerm.trim();
    if (term.length > 0) {
      makeDebouncedSearch.current?.(term);
      updateState({ noResults: false });
    } else {
      // Clear results if input is empty
      updateState({
        storiesResults: [],
        productResults: [],
        recommendationResults: { watches: [], jewellery: [] },
        categoriesResults: { watches: [], jewellery: [] },
        noResults: false,
      });
    }
  }, [state.inputSearchTerm]);

  // 8. Popular searches
  const fetchPopularSearches = async () => {
    try {
      const response = await getSearchSuggestions({
        method: "GET",
        query: state.activeTab,
      });
      const suggestedTerms =
        response?.response?.customSuggestions?.suggestedTerms?.map(
          (termObj) => termObj.originalTerm
        ) || [];

      updateState((prev) => ({
        popularSearches: {
          ...prev.popularSearches,
          [prev.activeTab]: suggestedTerms,
        },
      }));
    } catch (error) {
      console.error("Error fetching popular searches:", error);
    }
  };

  // 9. Brands & Products
  const fetchPopularProductsAndBrands = useCallback(async () => {
    try {
      const response = await getSearchResults({
        method: "GET",
        query: state.inputSearchTerm,
        categoryId: state.activeTab,
        limit: "3",
      });

      const brandRefinement = response?.response?.refinements?.find(
        (refinement) => refinement.attributeId === "c_brandName"
      );

      if (brandRefinement) {
        const brands = brandRefinement?.values
          ?.filter((value) => value.hitCount >= 0)
          ?.sort((a, b) => b.hitCount - a.hitCount)
          ?.slice(0, 4)
          ?.map((value) => ({
            id: value.value,
            hitCount: value.hitCount,
          }));

        const brandsData = await getCategory({
          method: "GET",
          cgid: "brands",
          locale: null,
        });

        const { cms } = await createAppContext();
        let brandPages = await fetchAllAmplienceContent({
          schema: "https://seddiqi.amplience.com/page/brand-page",
          hubName: cms.hubName,
        });

        if (country.toLowerCase() !== "sa") {
          brandPages.push(
            {
              pageLink: "rolex",
              image: {
                imageSrc: "",
                altText: "",
              },
              heading: "",
              description: "",
              lastModified: "",
            },
            {
              pageLink: "rolex/cpo",
              image: {
                imageSrc: "",
                altText: "",
              },
              heading: "",
              description: "",
              lastModified: "",
            }
          );
        }

        const transformedBrands = brands.map((facet) => {
          const normalizedFacetId = facet.id
            .replace(/[-_ ]/g, "")
            .toLowerCase();

          const match = brandsData.response?.categories?.find((brand) => {
            const normalizedBrandId = brand.id
              .replace(/[-_ ]/g, "")
              .toLowerCase();
            const normalizedBrandName = brand.name
              .replace(/[-_ ]/g, "")
              .toLowerCase();
            return (
              normalizedBrandId === normalizedFacetId ||
              normalizedBrandName === normalizedFacetId
            );
          });

          const isRolex = facet?.id.toLowerCase() === "rolex";
          const brandId = isRolex ? facet.id : match?.id ?? null;

          const hasNoBrandPage = !brandPages.some((x) =>
            isRolex
              ? x.pageLink?.toLowerCase().includes(facet?.id.toLowerCase())
              : x.pageLink?.toLowerCase().includes(match?.id.toLowerCase())
          );

          return {
            id: facet.id,
            name: match?.name || facet.id,
            hitCount: facet.hitCount,
            brandId: brandId,
            hasNoPage: hasNoBrandPage,
          };
        });

        updateState((prev) => ({
          popularBrands: {
            ...prev.popularBrands,
            [prev.activeTab]: transformedBrands,
          },
        }));
      }

      if (response?.response?.hits) {
        const topProductIds = response.response.hits
          .slice(0, 3)
          .map((product) => product.productId.replace(/\//g, "%2F"));
        const productDetails = await getProducts({
          method: "POST",
          pids: topProductIds.join(","),
        });

        updateState((prev) => ({
          productSuggestions: {
            ...prev.productSuggestions,
            [prev.activeTab]: productDetails,
          },
        }));
      }
    } catch (error) {
      console.error("Error fetching brand and product suggestions:", error);
    }
  }, [state.inputSearchTerm, state.activeTab]);

  // 10. Init fetch based on active tab
  const fetchInitialData = async () => {
    await Promise.all([
      fetchPopularSearches(),
      fetchPopularProductsAndBrands(),
      fetchStoriesResults(),
    ]);
  };

  // 11. When search is opened or tab changes
  useEffect(() => {
    if (state.isSearchOpen) {
      updateState({
        recommendationResults: { watches: [], jewellery: [] },
        categoriesResults: { watches: [], jewellery: [] },
      });
    }
  }, [state.isSearchOpen]);

  useEffect(() => {
    if (state.isSearchOpen && state.inputSearchTerm === "") {
      fetchInitialData();
    }
  }, [state.inputSearchTerm, state.isSearchOpen]);

  // 12. Open / Close search
  const openSearch = useCallback(() => {
    updateState({
      isSearchOpen: true,
      activeTab: ACTIVE_TABS.WATCHES,
      recommendationResults: { watches: [], jewellery: [] },
      categoriesResults: { watches: [], jewellery: [] },
    });
  }, []);

  const closeSearch = useCallback(() => {
    updateState((prev) => ({
      isSearchOpen: false,
      inputSearchTerm: "",
      recommendationResults: { watches: [], jewellery: [] },
      categoriesResults: { watches: [], jewellery: [] },
      productResults: [],
      storiesResults: [],
      noResults: false,
      isError: false,
      isLoading: false,
      isSearchResultLoading: false,
    }));
  }, []);

  useEffect(() => {
    if (!state.inputSearchTerm.trim()) {
      updateState((prev) => ({
        ...prev,
        recommendationResults: { watches: [], jewellery: [] },
        categoriesResults: { watches: [], jewellery: [] },
        productResults: [],
        storiesResults: [],
        noResults: false,
      }));
    }
  }, [state.inputSearchTerm]);

  // 13. Context Value
  const value: SearchContextType = {
    ...state,
    setInputSearchTerm: (term: string) =>
      updateState({ inputSearchTerm: term }),
    setActiveTab: (tab: string) => updateState({ activeTab: tab }),
    setStoriesResults: (results: any[]) =>
      updateState({ storiesResults: results }),
    setProductResults: (results: any[]) =>
      updateState({ productResults: results }),
    openSearch,
    closeSearch,
  };

  return (
    <SearchContext.Provider value={value}>{children}</SearchContext.Provider>
  );
};
