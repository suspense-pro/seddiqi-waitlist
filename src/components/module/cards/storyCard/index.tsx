import React, { useContext } from "react";
import Image from "next/image";
import styles from "./storyCard.module.scss";
import Typography from "@components/module/typography";
import Link from "next/link";
import { HeaderContext } from "@contexts/headerContext";
import { StoriesCardProps } from "@utils/models";
import { sanitizeInput } from "@utils/helpers";
const noProductImage = "/images/jpg/noProductImage.jpg";

const StoryCard: React.FC<StoriesCardProps> = ({
  item,
  className,
  closeSearch,
}) => {
  const imageData =
    item?.image?.imageSrc || item?.media?.image || item?.image?.image;

  const image =
    typeof imageData === "string"
      ? imageData
      : imageData
      ? `https://${imageData.defaultHost}/i/${imageData.endpoint}/${imageData.name}`
      : undefined;
  const altText = item?.image?.altText || item?.media?.altText || "";
  const title = item?.heading || item?.title || "";
  const subtitle = item?.description || item?.subTitle || "";
  const link = item?.pageLink ?? item?.link ?? "/";

  const headerContext = useContext(HeaderContext);
  const { setMenuOpen, updateCurrent } = headerContext;

  return (
    <Link
      onClick={(e) => {
        updateCurrent(null);
        setMenuOpen(false);
        closeSearch();
      }}
      href={`/${link}`}
    >
      <div className={`${styles.storyCardContainer} ${className}`}>
        <div className={styles.imgContainer}>
          {image ? (
            <Image
              className={styles.image}
              src={image}
              alt={altText}
              layout="fill"
              objectFit="cover"
            />
          ) : (
            <img
              src={noProductImage}
              alt="noProductImage"
              className={styles.image}
            />
          )}
        </div>

        <div className={`story-card-content ${styles.content}`}>
          {title && (
            <Typography variant="span" className={styles.title}>
              {title}
            </Typography>
          )}
          {subtitle && (
            <div className={styles.subtitle}>{sanitizeInput(subtitle)}</div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default StoryCard;
