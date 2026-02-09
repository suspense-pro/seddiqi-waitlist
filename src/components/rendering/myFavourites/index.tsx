import React, { useEffect, useState } from "react";
import styles from "./myFavourites.module.scss";
import { CloseIcon, MapIcon } from "@assets/images/svg";
import { Button, Loader, ProductCard, Typography } from "@components/module";
import { useSession } from "next-auth/react";
import { addProductToWishlist, getProducts, getWishlist, removeProductFromWishlist } from "@utils/sfcc-connector/dataService";
import { generateUniqueId } from "@utils/helpers/uniqueId";
import { useRouter } from "next/router";

const MyFavourites = ({ handleDashboardClick, isShowing }) => {
  const router = useRouter();
  const { data: session } = useSession();
  const userSession = session?.user;

  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const customerId = userSession?.customerId;
  const access_token = userSession?.accessToken;

  useEffect(() => {
    if (!customerId || !access_token) {
      // Guests: no API fetching
      setWishlistProducts([]);
      setWishlistIds([]);
      return;
    }

    const fetchWishlistAndProducts = async () => {
      setWishlistLoading(true);
      try {
        const wishlist = await getWishlist({ customerId, access_token, method: "GET" });
        const firstList = wishlist?.response?.data?.[0];
        const wishlistItems =
          firstList?.customerProductListItems ||
          firstList?.items ||
          firstList?.productItems ||
          [];

        const ids = wishlistItems.map(item => item.productId);
        setWishlistIds(ids);
        localStorage.setItem("wishlist", JSON.stringify(ids));

        if (ids.length > 0) {
          const productsResponse = await getProducts({
            pids: ids.join(","),
            method: "POST",
          });
          setWishlistProducts(productsResponse?.data || []);
        } else {
          setWishlistProducts([]);
        }
      } catch (error) {
        console.error("Error fetching wishlist:", error);
        setWishlistProducts([]);
      } finally {
        setWishlistLoading(false);
      }
    };

    fetchWishlistAndProducts();
  }, [customerId, access_token]);

  const removeFromWishlist = async (product) => {
    const id = product.productId || product.id;
  
    if (!customerId || !access_token) {
      router.push("/auth");
      return;
    }
  
    setWishlistLoading(true);
  
    try {
      await removeProductFromWishlist({ customerId, access_token, method: "DELETE", productId: id });
  
      const updatedWishlistIds = wishlistIds.filter(pid => pid !== id);
      setWishlistIds(updatedWishlistIds);
      setWishlistProducts(prev => prev.filter(p => (p.productId || p.id) !== id));
      localStorage.setItem("wishlist", JSON.stringify(updatedWishlistIds));
  
    } catch (error) {
      console.error("Error removing product from wishlist:", error);
    } finally {
      setWishlistLoading(false);
    }
  };
  

  return (
    <div className={`${styles.accountFavouritesContainer}`}>
      <div
        className={`${styles.favouritesContainer} ${wishlistProducts.length > 0 ? styles.favouritesSectionShowing : ""} ${
          isShowing ? styles.isShowing : ""
        }`}
      >
        <button className={styles.backButton} onClick={() => handleDashboardClick("", false)}>
          <span>Back to Dashboard</span>
        </button>

        <Typography align="left" variant="h2" className={styles.favouritesTitle}>
          My Favourites
        </Typography>

        {wishlistLoading ? (
          <Loader />
        ) : wishlistProducts.length > 0 ? (
          <div className={styles.withFavourites}>
            {wishlistProducts.map((product, ind) => (
              <div key={product.productId} className={styles.favouriteItem}>
                <ProductCard
                  key={generateUniqueId()}
                  item={{ ...product, tempId: ind + 1 }}
                  hasCarousel={true}
                  isWishlisted={true} // All products here are in wishlist
                  onToggleWishlist={() => removeFromWishlist(product)}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.noFavourites}>
            <Typography align="left" variant="p" className={styles.message}>
              You don’t have favourite items.
            </Typography>

            <Button
              className={styles.favouritesButton}
              title="Add Favourites"
              isLink={true}
              link={"/products/watches"}
              type="transparent"
              color="black_dark"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default MyFavourites;
