import { HeartIcon } from "@assets/images/svg";
import React, { useEffect, useState } from "react";
import styles from "./wishlistButton.module.scss";
import { addProductToWishlist, getWishlist, removeProductFromWishlist } from "@utils/sfcc-connector/dataService";
import { useSession } from "next-auth/react";

export interface WishlistButtonProps {
  productId: string;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
}

const WishlistButton = ({ productId, isWishlisted, onToggleWishlist }: WishlistButtonProps) => {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (loading) return;
    setLoading(true);

    await onToggleWishlist(productId);

    setLoading(false);
  };

  return (
    <div className={styles.wishlistButtonWrapper}>
      <button className={styles.heartButton} onClick={handleClick}>
        <HeartIcon fill={isWishlisted ? "#000" : "none"} />
      </button>
    </div>
  );
};

export default WishlistButton;
