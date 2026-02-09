import React, { useContext } from "react";
import styles from "./recommendedSearches.module.scss";
import Typography from "../../typography";
import ProductCard from "../../cards/productCard";
import { Button, Loader } from "@components/module";
import Image from "@components/module/image";
import { useRouter } from "next/router";
import Link from "next/link";
import { useSearchContext } from "@contexts/searchContext";
import { generateUniqueId } from "@utils/helpers/uniqueId";
import { useDeviceWidth } from "@utils/useCustomHooks";
import { capitalizeEachWord } from "@utils/helpers/capitalizeEachWord";

const noProductImage = "/images/jpg/noProductImage.jpg";

const RecommendedSearches = ({
  categoryDetails,
  productRecommendation,
  searchTerm,
  isLoading,
  closeSearch
}) => {
  const { activeTab } = useSearchContext();
  const router = useRouter();
  const isDesktop = useDeviceWidth()[0];

  const highlightMatch = (text, searchTerm) => {
    if (!searchTerm) return text;
    const regex = new RegExp(`(${searchTerm})`, "gi");
    return text.split(regex).map((part, index) =>
      part.toLowerCase() === searchTerm.toLowerCase() ? (
        <span key={index} className={styles.highlighted}>
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  const handleViewAllClick = () => {
    closeSearch();
    const path = `/search?t=${activeTab.toLowerCase()}&q=${searchTerm}`;

    router.push(path, undefined, { scroll: true });
  };

 

  const productName = (product) => {
    const isWatches =
      product?.c_groupName?.toLowerCase().includes("watch") ||
      product?.c_groupName?.toLowerCase().includes("clock");
    const family = product?.c_family;
    const additional = product?.c_additionalField1;

    let productType: string | null = null;

    if (!isWatches) {
      productType = additional ?? "";
    } else if (family && additional) {
      productType = `${family} - ${additional}`;
    } else {
      productType = family ?? additional ?? "";
    }

    return productType;
  };

  return (
    <div className={styles.tabContainer}>
      <div className={styles.listsContainer}>
        <Typography variant="p" className={styles.popularSearch}>
          In Categories
        </Typography>
        <ul className={styles.popularBrandListStyle}>
          {categoryDetails.map((category, index) => (
            <li key={index}>
              <Link
                href={
                  category.toLowerCase().includes("rolex")
                    ? `/${category.toLowerCase()}`
                    : `/brand/${category.toLowerCase()}`
                }
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeSearch}
              >
                {highlightMatch(category, searchTerm)}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.hiddenScrollbar}>
        <Typography variant="p" className={styles.popularProducts}>
          Recommended {searchTerm}
        </Typography>
        <div className={styles.productListContainer}>
          <div className={styles.productList}>
            {Array.isArray(productRecommendation) &&
              productRecommendation?.length > 0 &&
              productRecommendation?.slice(0, 6).map((product, index) => (
                <Link
                  href={`/product/${product.id.replace(/\//g, "%2F")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  prefetch={false}
                  key={generateUniqueId()}
                  onClick={closeSearch}
                >
                  <div key={index} className={styles.productCardContainer}>
                    {product?.imageGroups?.[0]?.images?.length > 0 ? (
                      <img
                        className={styles.image}
                        src={product?.imageGroups?.[0]?.images?.[0]?.link}
                        alt={
                          product?.imageGroups?.[0]?.images?.[0]?.alt ||
                          "Product Image"
                        }
                        height={isDesktop ? 144 : 120}
                        width={isDesktop ? 108 : 90}
                      />
                    ) : (
                      <img
                        className={styles.image}
                        src={noProductImage}
                        alt="noProductImage"
                      />
                    )}
                    <div className={styles.content}>
                      <Typography
                        align="left"
                        variant="span"
                        className={styles.brandName}
                      >
                        {product.c_brandName}
                      </Typography>
                      <Typography
                        align="left"
                        variant="span"
                        className={styles.modelName}
                      >
                        {capitalizeEachWord(productName(product))}
                      </Typography>
                      {product?.price && (
                        <div className={styles.priceWrapper}>
                          <span className={styles.currency}>
                            {product.currency}
                          </span>
                          <span className={styles.price}>{product.price}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
          </div>
          {productRecommendation?.length > 6 && (
            <div className={styles.viewAllBtnContainer}>
              <Button
                isLink={false}
                link={""}
                className={styles.viewAllBtn}
                title={"View All"}
                color="black_dark"
                type={"plain"}
                clickHandler={handleViewAllClick}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecommendedSearches;
