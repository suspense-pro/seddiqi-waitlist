import React, { useState, useRef, useMemo, useEffect } from "react";
import styles from "./bookAnAppointmentBrandListing.module.scss";
import Button from "../../button";
import { useDeviceWidth } from "@utils/useCustomHooks";
import { CloseIcon, SearchIcon, Tick } from "@assets/images/svg";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import { useBookAppointmentContext } from "@contexts/bookAppointmentContext";

export type Category = "watches" | "jewellery";

interface Brand {
  id: string;
  name: string;
}

interface Props {
  height?: boolean;
  categories: Brand[];
  brandPages?: any[];
  haveScrollbars?: boolean;
  categoryType: Category;
  viewAllBrandsCta?: {
    url: string;
    label: string;
    color?: string;
    type?: string;
  };
}

const BookAnAppointmentBrandListing: React.FC<Props> = ({
  height = true,
  categories,
  brandPages = [],
  haveScrollbars,
  categoryType,
  ...content
}) => {
  const alphabet = [...Array(26).keys()].map((i) =>
    String.fromCharCode(i + 97)
  );

  const [selectedLetter, setSelectedLetter] = useState("A");
  const [searchTerm, setSearchTerm] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [popularSearches, setPopularSearches] = useState<string[]>([]);
  const [brands, setBrands] = useState<Brand[]>(categories);
  const [highlightedBrand, setHighlightedBrand] = useState<string | null>(null);
  const [highlightedLetter, setHighlightedLetter] = useState<string | null>(
    null
  );

  const alphabetNavRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const brandListRef = useRef<HTMLDivElement>(null);
  const swiperRef = useRef(null);
  const searchWrapperRef = useRef<HTMLDivElement>(null);

  const isDesktop = useDeviceWidth();

  const {
    selectedJewellery,
    setSelectedJewellery,
    selectedWatches,
    setSelectedWatches,
    handleCheckboxChange,
  } = useBookAppointmentContext();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const suggestions: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.includes("Suggestions")) {
          const storedValue = localStorage.getItem(key);
          if (storedValue) {
            try {
              const parsedValue = JSON.parse(storedValue);
              if (Array.isArray(parsedValue)) {
                parsedValue.forEach((item) => {
                  if (item.name) {
                    suggestions.push(item.name);
                  }
                });
              }
            } catch (error) {
              console.error(`Error parsing JSON for key ${key}:`, error);
            }
          }
        }
      }
      setPopularSearches(suggestions);
    }
  }, []);

  const handleLetterClick = (letter: string) => {
    setSelectedLetter(letter);
    const section = document.getElementById(`section-${letter}`);

    if (section && brandListRef.current) {
      section.scrollIntoView({
        behavior: "smooth",
        block: "start",
        inline: "nearest",
      });

      if (haveScrollbars === true) {
        window.scrollBy(0, 0);
      }
    }
  };

  const enabledAlphabets = useMemo(() => {
    const enabled: string[] = [];
    brands?.forEach((brand) => {
      const firstLetter = brand.id[0]?.toLowerCase();
      if (firstLetter && !enabled.includes(firstLetter)) {
        enabled.push(firstLetter);
      }
    });
    return enabled.sort();
  }, [brands]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const highlightText = (text: string, search: string | null) => {
    if (!search) return text;

    const regex = new RegExp(`(${search})`, "gi");
    const parts = text.split(regex);
    return (
      <span>
        {parts.map((part, index) =>
          part.toLowerCase() === search.toLowerCase() ? (
            <span key={index} className={styles.highlightedLetters}>
              {part}
            </span>
          ) : (
            part
          )
        )}
      </span>
    );
  };

  const filteredBrands = useMemo(() => {
    if (!searchTerm) return brands;
    return brands.filter((brand) =>
      brand.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [brands, searchTerm]);

  useEffect(() => {
    if (swiperRef.current) {
      // @ts-ignore
      swiperRef.current.swiper?.update();
    }
  }, [filteredBrands]);

  const handleMouseDown = (e: any) => {
    isDraggingRef.current = true;
    startXRef.current = e.pageX || e.touches[0].pageX;
    scrollLeftRef.current = alphabetNavRef.current?.scrollLeft ?? 0;
  };

  const handleMouseMove = (e: any) => {
    if (!isDraggingRef.current) return;
    e.preventDefault();
    const x = e.pageX || e.touches[0].pageX;
    const walk = (x - startXRef.current) * 2;
    if (alphabetNavRef.current) {
      alphabetNavRef.current.scrollLeft = scrollLeftRef.current - walk;
    }
  };

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false;
  };

  useEffect(() => {
    setBrands(categories);
  }, [categories]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchWrapperRef.current &&
        !searchWrapperRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (!searchTerm) {
      setHighlightedLetter(null);
      setHighlightedBrand(null);
      return;
    }

    const firstLetter = searchTerm[0].toLowerCase();
    const normalizedSearch = searchTerm.toLowerCase().replace(/\s/g, "");
    setHighlightedLetter(firstLetter);
    setHighlightedBrand(normalizedSearch);
    setShowSuggestions(false);
  }, [searchTerm]);

  const renderBrandSection = (letter: string, renderAllBrands = false) => {
    const brandsForLetter = (renderAllBrands ? categories : filteredBrands).filter(
      (brand) => brand.name.toLowerCase().startsWith(letter)
    );

    if (brandsForLetter.length === 0) return null;

    return (
      <div key={letter} id={`section-${letter}`} className={styles.brandGroup}>
        <h4
          className={`${styles.letterHeading} ${
            highlightedLetter === letter ? styles.boldText : ""
          }`}
        >
          {letter.toUpperCase()}
        </h4>
        <div className={styles.brandColumn}>
          {brandsForLetter.map(({ id, name }, ind) => {
            const brandClass = name.toLowerCase().replace(/\s/g, "");
            const isHighlighted = highlightedBrand === brandClass;

            return (
              <div key={ind} className={styles.brandName}>
                <label
                  htmlFor={`checkbox-${name}`}
                  className={`${styles.checkboxLabel} brand-${brandClass} ${
                    isHighlighted ? styles.highlightedLetters : ""
                  }`}
                >
                  <input
                    className={styles.inputCheckbox}
                    type="checkbox"
                    id={`checkbox-${name}`}
                    checked={
                      categoryType === "watches"
                        ? selectedWatches.includes(name)
                        : selectedJewellery.includes(name)
                    }
                    onChange={() => handleCheckboxChange(name, categoryType)}
                  />
                  <div className={styles.checkbox}>
                    <Tick className={styles.tick} />
                  </div>
                  {highlightText(name, null)}
                </label>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const NoResultsMessage = () => {
    return (
      <div className={styles.noResultsMessage}>No search results found.</div>
    );
  };

  return (
    <div className={styles.brandSectionContainer}>
      <div className={styles.searchInputContainer}>
        <SearchIcon fill="#403F3D" className={styles.searchIcon} />
        <div className={styles.searchWrapper} ref={searchWrapperRef}>
          <div className={styles.inputWithClear}>
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              onFocus={() => setShowSuggestions(true)}
              placeholder="Search a Brand"
              className={styles.searchInput}
            />
            {searchTerm && (
              <button
                className={styles.clearButton}
                onClick={() => {
                  setSearchTerm("");
                  setShowSuggestions(false);
                }}
                aria-label="Clear search"
              >
                <CloseIcon />
              </button>
            )}
          </div>

          {showSuggestions && (
            <div className={styles.suggestionsContainer}>
              <div className={styles.suggestionSection}>
                <div className={styles.suggestionHeader}>Popular Searches</div>
                {popularSearches
                  .filter((search) =>
                    search.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  .map((search, index) => (
                    <div
                      key={`popular-${index}`}
                      className={styles.suggestionItem}
                      onClick={() => {
                        setSearchTerm(search);
                        setShowSuggestions(false);
                      }}
                    >
                      {highlightText(search, null)}
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div
      ref={alphabetNavRef}
      className={styles.alphabetNav}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUpOrLeave}
      onMouseLeave={handleMouseUpOrLeave}
      onTouchStart={handleMouseDown}
      onTouchMove={handleMouseMove}
      onTouchEnd={handleMouseUpOrLeave}
    >
      {Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)).map(
        (letter) => (
          <button
            key={letter}
            className={`${styles.alphabetLetter} ${
              brands.some((x) =>
                x.id.toLowerCase().startsWith(letter.toLowerCase())
              )
                ? styles.enabled
                : styles.disabled
            }`}
            onClick={() => handleLetterClick(letter.toLowerCase())}
            disabled={
              brands.filter((x) =>
                x.id.toLowerCase().startsWith(letter.toLowerCase())
              ).length < 1
            }
          >
            {letter}
          </button>
        )
      )}
    </div>


      {filteredBrands?.length === 0 && <NoResultsMessage />}

      {haveScrollbars ? (
        <SimpleBar
          style={{ maxHeight: 266 }}
          className={styles.simpleScrollbar}
        >
          <div
            className={`${height && styles.brandListHeight} ${styles.brandList}`}
            ref={brandListRef}
          >
            {enabledAlphabets.map((letter) =>
              renderBrandSection(letter, filteredBrands?.length === 0)
            )}
          </div>
        </SimpleBar>
      ) : (
        <div
          className={`${height && styles.brandListHeight} ${styles.brandList}`}
          ref={brandListRef}
        >
          {enabledAlphabets.map((letter) =>
            renderBrandSection(letter, filteredBrands?.length === 0)
          )}
        </div>
      )}

      {content?.viewAllBrandsCta && (
        <div className={styles.btnContainer}>
          <Button
            isLink={true}
            link={content?.viewAllBrandsCta?.url}
            title={content?.viewAllBrandsCta?.label}
            color={content?.viewAllBrandsCta?.color}
            type={content?.viewAllBrandsCta?.type}
          />
        </div>
      )}
    </div>
  );
};

export default BookAnAppointmentBrandListing;
