export interface SearchProps {
    content?:[];

  }
  
export interface NoResultsProps {
    message?: string;
  }
  
  export interface SearchContextType {
    inputSearchTerm: string;
    setInputSearchTerm: (term: string) => void;
  
    activeTab: string;
    setActiveTab: (tab: string) => void;
  
    popularBrands: {
      watches: string[];
      jewellery: string[];
    };
  
    popularSearches: {
      watches: string[];
      jewellery: string[];
    };
  
    productSuggestions: {
      watches: string[];
      jewellery: string[];
    };
  
    recommendedProductSuggestions: any[];
    recommendationResults:  {
      watches: string[];
      jewellery: string[];
    };
    categoriesResults:  {
      watches: string[];
      jewellery: string[];
    };
    noResults: boolean;
    categorySuggestions: any[];
    storiesResults: any[];
    setStoriesResults: (stories: any[]) => void;
    productResults: any[];
    setProductResults: (products: any[]) => void;
  
    openSearch: () => void;
    closeSearch: () => void;
  
    isError: boolean;
    isLoading: boolean;
    isSearchOpen: boolean;
    isSearchResultLoading: boolean;
  }
  