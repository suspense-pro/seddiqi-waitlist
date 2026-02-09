import React, {
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from "react";
import Typography from "@components/module/typography";
import HeartIcon from "@assets/images/svg/HeartIcon";
import styles from "./productCard.module.scss";
import Image from "next/image";
import WishlistButton from "@components/module/wishlistButton";
import { UserContext } from "@contexts/userContext";
import { HoverProductSlider, CarouselBtns, Button } from "@components/module";
import Link from "next/link";
import ProductBadge from "@components/module/product/badge";
import { useGeo } from "@contexts/geoLocationContext";
import usePriceControl from "@utils/useCustomHooks/usePriceControl";
import { ArrowRight } from "@assets/images/svg";
import { useGetDisplayPrice } from "@utils/useCustomHooks/useGetDisplayPrice";
import { toTitleCase } from "@utils/helpers";

// TEMP
const WATCH_TYPE = "Classic Fusion";

const slides = [
  "/images/png/product_watch_01.png",
  "/images/png/product_watch_02.png",
  "/images/png/product_watch_03.png",
  "/images/png/product_watch_04.png",
];

interface Props {
  item: any;
  accessToken?: string;
  customerId?: string;
  hasCarousel?: boolean;
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: string) => void;
}

const ProductCard = ({
  item,
  accessToken,
  customerId,
  hasCarousel = false,
  isWishlisted,
  onToggleWishlist,
}: Props) => {
  if (!item) return null;

  const [swiper, setSwiper] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const {
    id,
    name,
    image,
    pricePerUnit,
    priceCurrency,
    c_brandName,
    c_model,
    c_edition,
    c_additionalField1,
    c_family,
    imageGroups,
    productId,
    representedProduct,
    orderable,
    price,
    currency,
    c_groupName,
  } = item;

  const cleanedId = (id ?? productId).replace(/\//g, "%2F");
  const groupName =
    representedProduct?.c_groupName?.toLowerCase() ??
    c_groupName?.toLowerCase();

  const isWatches = groupName.includes("watch") || groupName.includes("clock");
  const family = c_family ?? representedProduct?.c_family;
  const additional =
    c_additionalField1 ?? representedProduct?.c_additionalField1;

  let productType: string | null = null;

  if (!isWatches) {
    productType = additional ?? null;
  } else if (family && additional) {
    productType = `${family} - ${additional}`;
  } else {
    productType = family ?? additional ?? "";
  }

  const geo = useGeo();

  const brandName = (
    c_brandName ?? representedProduct?.c_brandName
  )?.toLowerCase();

  const { matchedBrandName, hidePrice, priceCeiling, priceLogic } =
    usePriceControl(brandName);

  const displayPrice = useGetDisplayPrice({
    brandName,
    geoCountry: geo?.country,
    price: Number(price),
    currency,
    hidePrice,
    priceCeiling,
    priceLogic,
  });

  let priceContent = null;

  if (
    displayPrice === "priceOnDemand" ||
    displayPrice === "priceOnDemandRcpo"
  ) {
    priceContent = null;
  } else if (displayPrice) {
    priceContent = (
      <Typography align="center" variant="p" className={styles.price}>
        {displayPrice}
      </Typography>
    );
  }

  const handlePrevClick = useCallback(() => {
    if (swiper) {
      if (activeIndex === 0) {
        swiper.slideToLoop(slides.length - 1);
      } else {
        swiper.slidePrev();
      }
    }
  }, [swiper, activeIndex]);

  const handleNextClick = useCallback(() => {
    if (swiper) {
      if (activeIndex === slides.length - 1) {
        swiper.slideToLoop(0);
      } else {
        swiper.slideNext();
      }
    }
  }, [swiper, activeIndex]);

  const edition = representedProduct?.c_edition ?? c_edition ?? "";

  const orderableStatus = orderable ?? item?.inventory?.orderable ?? false;

  const getBadgeTag = (): string => {
    if (!orderableStatus && !brandName?.toLowerCase().includes("rolex")) {
      return "Sold Out";
    }

    if (edition.toLowerCase() === "limited edition") {
      return edition;
    }

    return "";
  };

  const badgeTag = getBadgeTag();

  const matchedImageGroup = imageGroups?.find((group) =>
    group?.images?.some((img) => img?.link === image?.link)
  );
  const totalSlides = imageGroups?.[0]?.images?.length || 0;
  const fallbackImage =
    imageGroups?.[0]?.images?.[0]?.absUrl ||
    imageGroups?.[0]?.images?.[0]?.link ||
    "";
  const imageSrc = image?.absUrl || image?.link || fallbackImage || "";

  return (
    <div
      style={{
        order: item?.tempId,
        gridRowEnd: `span 1`,
        gridColumnEnd: `span 1`,
      }}
      className={styles.productContainer}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={styles.productBadgeContainer}>
        <ProductBadge tagText={badgeTag} />
      </div>
      <WishlistButton productId={productId ?? representedProduct?.id} isWishlisted={isWishlisted} onToggleWishlist={onToggleWishlist} />
      <div className={styles.imgContainer}>
        {imageGroups && hasCarousel && isHovered && totalSlides > 1 && (
          <>
            {activeIndex !== 0 && (
              <div
                onClick={(e) => {
                  e.preventDefault();
                  if (activeIndex > 0) handlePrevClick();
                }}
              >
                <ArrowRight
                  fill={`${activeIndex === 0 ? "#cecacb" : "#2B2219"}`}
                  width={"6.8"}
                  height={"13.6"}
                  className={styles.arrowLeft}
                />
              </div>
            )}

            {activeIndex !== totalSlides - 1 && (
              <div
                onClick={(e) => {
                  e.preventDefault();
                  handleNextClick();
                }}
              >
                <ArrowRight
                  width={"6.8"}
                  height={"13.6"}
                  className={styles.arrowRight}
                />
              </div>
            )}
          </>
        )}
        {imageGroups && hasCarousel && isHovered && matchedImageGroup ? (
          <HoverProductSlider
            slides={matchedImageGroup?.images}
            setSwiper={setSwiper}
            setActiveIndex={setActiveIndex}
            setTransition={"slide"}
            setSpeed={500}
            href={`/product/${cleanedId}`}
          />
        ) : (
          <Image
            layout="fill"
            objectFit="contain"
            alt={`Non-Slide`}
            src={imageSrc}
          />
        )}
      </div>
      <div className={styles.productBottom}>
        <div className={styles.info}>
          <Link
            href={`/product/${cleanedId}`}
            rel="noopener noreferrer"
            className={styles.title}
          >
            <Typography align="center" variant="p">
              {c_brandName ?? representedProduct?.c_brandName}
            </Typography>
          </Link>
          <Link
            href={`/product/${cleanedId}`}
            rel="noopener noreferrer"
            className={styles.title}
          >
            <Typography align="center" variant="p" className={styles.type}>
              {toTitleCase(productType)}
            </Typography>
          </Link>

          {priceContent}
        </div>
        {imageGroups && hasCarousel && isHovered ? (
          <CarouselBtns
            swiper={swiper}
            activeIndex={activeIndex}
            slides={imageGroups[0].images}
            btnWidth={16}
            btnColor={"grey-light-5"}
          />
        ) : (
          <div className={styles.placeholderBtns}></div>
        )}
      </div>
    </div>
  );
};

export default React.memo(ProductCard);
