import React, { useState } from "react";
import styles from "./popularProducts.module.scss";
import Typography from "../../typography";
import { generateUniqueId } from "@utils/helpers/uniqueId";
import { useRouter } from "next/router";
import Image from "next/image";
import Link from "next/link";
const noProductImage = "/images/jpg/noProductImage.jpg";

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

const PopularProducts = ({
  popularBrands,
  popularSearches,
  productSuggestions,
  closeSearch,
}) => {
  const [isLoading, setLoading] = useState(true);
  const router = useRouter();

  const handleNavigation = (type, value) => {
    if (type === "search") {
      router.push(`/${value.toLowerCase()}`);
    } else if (type === "brand") {
      router.push(`/${value.toLowerCase()}`);
    }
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

  const brandPageLink = (brandId: string) => {
    if (!brandId) {
      return "#";
    }

    const link = brandId.includes("rolex") ? brandId : `/brand/${brandId}`;
    return link;
  };

  return (
    <div className={styles.tabContainer}>
      <div className={styles.listsContainer}>
        <div>
          <Typography variant="p" className={styles.popularSearch}>
            Popular Searches
          </Typography>
          <ul className={styles.popularSearchListStyle}>
            {popularSearches.map((search, index) => (
              <li key={index}>
                <Link
                  href={`/search?q=${search.toLowerCase()}`}
                  target="_self"
                  rel="noopener noreferrer"
                  prefetch={false}
                  onClick={closeSearch}
                >
                  {search}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <Typography variant="p" className={styles.popularBrands}>
            Popular Brands
          </Typography>
          <ul className={styles.popularBrandListStyle}>
            {popularBrands?.map((brand, index) => (
              <li key={index}>
                <Link
                  href={`${brandPageLink(brand?.brandId?.toLowerCase())}`}
                  target="_self"
                  rel="noopener noreferrer"
                  prefetch={false}
                  onClick={closeSearch}
                  className={`${brand?.hasNoPage ? "disabled-link" : ""}`}
                >
                  {brand?.name?.toLowerCase()}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={styles.hiddenScrollbar}>
        <Typography variant="p" className={styles.popularProducts}>
          Popular Products
        </Typography>
        <div className={styles.productList}>
          {Array.isArray(productSuggestions?.data) &&
            productSuggestions?.data?.length > 0 &&
            productSuggestions?.data.map((product, index) => (
              <div className={styles.popularProductCard} key={index}>
                <Link
                  href={`/product/${product.id.replace(/\//g, "%2F")}`}
                  className="group"
                  target="_self"
                  rel="noopener noreferrer"
                  prefetch={false}
                  onClick={closeSearch}
                >
                  <div className={styles.productImageContainer}>
                    {product?.imageGroups?.[0]?.images?.length > 0 ? (
                      <Image
                        alt="product image"
                        src={product.imageGroups[0]?.images[0].link}
                        fill
                        objectFit="contain"
                        className={cn(
                          "object-cover duration-700 ease-in-out group-hover:opacity-75",
                          isLoading
                            ? "scale-110 blur-2xl grayscale"
                            : "scale-100 blur-0 grayscale-0"
                        )}
                        onLoad={() => setLoading(false)}
                      />
                    ) : (
                      <img
                        src={noProductImage}
                        alt="noProductImage"
                        className={cn(
                          "object-cover duration-700 ease-in-out group-hover:opacity-75",
                          isLoading
                            ? "scale-110 blur-2xl grayscale"
                            : "scale-100 blur-0 grayscale-0"
                        )}
                        onLoad={() => setLoading(false)}
                      />
                    )}
                  </div>

                  <div className={styles.productInfo}>
                    {product?.c_brandName && <p>{product.c_brandName}</p>}
                    {product?.c_model && <p>{productName(product)}</p>}
                  </div>
                </Link>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default PopularProducts;
