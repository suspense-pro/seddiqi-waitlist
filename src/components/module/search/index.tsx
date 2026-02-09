import React, { useState, useEffect, useRef } from "react";
import styles from "./search.module.scss";
import Typography from "../typography";
import RichText from "../richText";
import { Button, Loader } from "@components/module";
import { SearchIcon } from "@assets/images/svg";
import { CloseIconV2 } from "@assets/images/svg";
import { SearchProps } from "@utils/models/search";
import {
  PopularProducts,
  SearchTabs,
  RecommendedSearches,
  StoriesResults,
  NoSearchResultFound,
} from "@components/module";
import { useSearchContext } from "@contexts/searchContext";
import { ACTIVE_TABS } from "@contexts/searchContext";

interface Props {
  closeSearch: () => void;
}

const Search = ({ closeSearch }: Props) => {
  const {
    inputSearchTerm,
    setInputSearchTerm,
    activeTab,
    setActiveTab,
    popularBrands,
    popularSearches,
    productSuggestions,
    recommendationResults,
    categoriesResults,
    storiesResults,
    noResults,
    categorySuggestions,
    isLoading,
    isSearchOpen,
    isSearchResultLoading,
  } = useSearchContext();

  const [open, setOpen] = useState(false)
  const inputRef = useRef(null);

  useEffect(() => {
    if (isSearchOpen) {
      document.documentElement.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "auto";
    }

    return () => {
      document.documentElement.style.overflow = "auto";
    };
  }, [isSearchOpen]);

  useEffect(() => {
    if (isSearchOpen) {
      inputRef.current?.focus();
    }
  }, [isSearchOpen, activeTab]);

  const suggestions = productSuggestions["suggestedPhrases"] || [];


  const handleSelect = (phrase: string) => {
    setInputSearchTerm(phrase);
    setOpen(false)
  };

  return (
    <div className={styles.searchWrapper}>
      <div className={styles.searchBarWrapper}>
        <div className={styles.searchBarContainer}>
          <SearchIcon fill="#" className={styles.searchIcon} />
          <input
            ref={inputRef}
            type="text"
            placeholder={
              activeTab?.toLowerCase() === "stories"
                ? `Search ${activeTab} / blogs`
                : `Search ${activeTab}`
            }
            value={inputSearchTerm}
            className={styles.searchInput}
            onChange={(e) => {setInputSearchTerm(e.target.value), setOpen(true)}}
          />
        </div>

        <div onClick={closeSearch} className={styles.closeIcon}>
          <CloseIconV2 className={styles.closeIcon} />
        </div>

        {suggestions.length > 0 && inputSearchTerm && open &&(
          <ul className={styles.suggestionsDropdown}>
            {suggestions.map((s, i) => (
              <li key={i} onMouseDown={() => handleSelect(s.phrase)} className={styles.suggestionItem}>
                {s.phrase}
              </li>
            ))}
          </ul>
        )}
      </div>

      {inputSearchTerm && !isLoading && (
        <div className={styles.autocompleteSuggestions}>
          {categorySuggestions.map((suggestion, index) => (
            <div key={index} className={styles.suggestionItem}>
              {suggestion}
            </div>
          ))}
        </div>
      )}

      <div className={styles.searchContentWrapper}>
        {!noResults && (
          <SearchTabs
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            results={recommendationResults}
          />
        )}
        {inputSearchTerm &&
        [ACTIVE_TABS.WATCHES, ACTIVE_TABS.JEWELLERY].includes(activeTab) ? (
          <>
            {!isSearchResultLoading && noResults ? (
              <NoSearchResultFound message={inputSearchTerm} />
            ) : (
              <RecommendedSearches
                categoryDetails={categoriesResults[activeTab] || []}
                productRecommendation={recommendationResults[activeTab] || []}
                searchTerm={inputSearchTerm}
                isLoading={isSearchResultLoading}
                closeSearch={closeSearch}
              />
            )}
          </>
        ) : (
          <>
            {activeTab === ACTIVE_TABS.STORIES && (
              <div className={styles.storiesWrapper}>
                <StoriesResults
                  storiesResults={storiesResults}
                  searchTerm={inputSearchTerm}
                  closeSearch={closeSearch}
                />
              </div>
            )}
            {[ACTIVE_TABS.WATCHES, ACTIVE_TABS.JEWELLERY].includes(
              activeTab
            ) && (
              <PopularProducts
                popularBrands={popularBrands?.[activeTab] || []}
                popularSearches={popularSearches?.[activeTab] || []}
                productSuggestions={productSuggestions?.[activeTab] || []}
                closeSearch={closeSearch}
              />
            )}
          </>
        )}
        {isSearchResultLoading && <Loader />}
      </div>
    </div>
  );
};

export default Search;
