import SideDrawer from "@components/module/sideDrawer";
import React from "react";
import styles from "./varientSelectorFlyoutCard.module.scss";

import Image from "next/image";
import { useRouter } from "next/router";

const VariantCard = ({ src, alt, link, title, selected, onClick }) => {
  return (
    <div className={`${styles.variantCard}`} onClick={onClick}>
      <div className={`${selected ? styles.selected : ""}`}>
        <div className={styles.imageWrapper}>
          <Image src={src} alt={alt} width={200} height={200} />
        </div>
        <p className={styles.title}>{title}</p>
      </div>
    </div>
  );
};

const VarientFlyoutCard = ({ varientFlycard, setVarientFlyCard, varients }) => {
  const router = useRouter();
  const { slug: paramId } = router.query;

  return (
    <SideDrawer
      isOpen={varientFlycard}
      onClose={() => {
        setVarientFlyCard(false);
      }}
      showFooter={false}
      showBackButton={false}
      title={`${varients?.length || 0} VARIATIONS`}
      position="right"
      button2Color={"black_dark"}
    >
      <div className={styles.gridWrapper}>
        {varients
          ?.reduce((rows, variant, i) => {
            if (i % 2 === 0) rows.push([]);
            rows[rows.length - 1].push(variant);
            return rows;
          }, [])
          .map((row, rowIndex) => (
            <div key={rowIndex} className={styles.variantRow}>
              {row.map((variant, colIndex) => {
                const variantId = variant?.id?.toString();
                const isSelected = variantId === paramId?.toString();

                return (
                  <VariantCard
                    key={colIndex}
                    src={variant?.imageGroups?.[0]?.images?.[0]?.link}
                    link={`/product/${variantId}`}
                    alt={variant?.alt}
                    title={variant?.title}
                    selected={isSelected}
                    onClick={() => {
                      router.push(`/product/${variantId}`);
                    }}
                  />
                );
              })}
            </div>
          ))}
      </div>
    </SideDrawer>
  );
};

export default VarientFlyoutCard;
