// components/module/variantSelector.tsx
import React, { useState, useEffect } from "react";
import Image from "next/image";
import styles from "./variantSelector.module.scss";
import Link from "next/link";
import { useRouter } from "next/router";

const MAX_VISIBLE = 3;

export const VariantSelector = ({ variants = [], setVarientFlyCard }) => {
  const router = useRouter();
  const { slug: paramId } = router.query;

  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (paramId && variants.length > 0) {
      const matchedIndex = variants.findIndex(
        (variant) => variant?.id?.toString() === paramId?.toString()
      );
      if (matchedIndex !== -1) {
        setSelectedIndex(matchedIndex);
      }
    }
  }, [paramId, variants]);

  const handleSelect = (index) => {
    setSelectedIndex(index);
  };

  const visibleVariants = variants.slice(0, MAX_VISIBLE);
  const extraCount = variants.length - MAX_VISIBLE;

  const setFlyoutCard = () => {
    setVarientFlyCard(true);
  };

  return (
    <div className={styles.variantSelector}>
      {visibleVariants.map((variant, index) => (
        <div
          key={index}
          className={`${styles.variant} ${
            selectedIndex === index ? styles.selected : ""
          }`}
          onClick={() => handleSelect(index)}
        >
          <Link href={`/product/${variant?.id}`}>
            <Image
              fill
              src={variant?.imageGroups?.[0]?.images?.[0]?.link}
              alt={variant.alt || "variant image"}
              className={styles.image}
            />
          </Link>
        </div>
      ))}
      {extraCount > 0 && (
        <div onClick={setFlyoutCard} className={styles.variantExtra}>
          +{extraCount}
        </div>
      )}
    </div>
  );
};

export default VariantSelector;
