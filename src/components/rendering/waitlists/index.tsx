import React, { useState, useEffect } from "react";
import styles from "./waitlists.module.scss";
import { Typography, Button } from "@components/module";
import { MailIcon, PhoneIcon, WhatsappIcon } from "@assets/images/svg";
import Image from "next/image";
import { formatCurrency } from "@utils/helpers/formatCurrency";

 const mockWaitlistItems = [
  {
    id: "1",
    image: "/images/png/product_watch_01.png",
    brand: "ROLEX",
    model: "Submariner",
    price: 110500,
    currency: "AED"
  },
  {
    id: "2",
    image: "/images/png/product_watch_02.png",
    brand: "MESSIKA",
    model: "Move Joaillerie Wedding Ring",
    price: 16300,
    currency: "AED"
  },
  {
    id: "3",
    image: "/images/png/product_watch_03.png",
    brand: "ROLEX",
    model: "Oyster-perpetual 41, Oystersteel",
    price: 92000,
    currency: "AED"
  },
  {
    id: "4",
    image: "/images/png/product_watch_04.png",
    brand: "CLAUDE MEYLAN",
    model: "Lac Black Valjoux 7750",
    price: 20500,
    currency: "AED"
  },
  {
    id: "5",
    image: "/images/png/product_watch_01.png",
    brand: "MORITZ GROSSMANN",
    model: "5396G-017",
    price: 26500,
    currency: "AED"
  },
  {
    id: "6",
    image: "/images/png/product_watch_02.png",
    brand: "ROLEX",
    model: "Datejust",
    price: 84700,
    currency: "AED"
  }
];

const Waitlists = ({user, token, onDataChange}) => {
  const userInfo = user;
  const tokenInfo = token;
  const [waitlistItems, setWaitlistItems] = useState(mockWaitlistItems);

  // Notify parent component when data changes
  useEffect(() => {
    if (onDataChange) {
      onDataChange(waitlistItems.length > 0);
    }
  }, [waitlistItems.length, onDataChange]);

  const handleCancelRequest = (itemId: string) => {
    // TODO: Implement cancel request functionality
    console.log("Cancel request for item:", itemId);
    // Remove item from waitlist
    setWaitlistItems(prevItems => prevItems.filter(item => item.id !== itemId));
  };

  const handleViewAll = () => {
    // TODO: Implement view all functionality
    console.log("View all waitlist items");
  };

  return (
    <div className={styles.waitlistsContainer}>
      <Typography align="left" variant="h2" className={styles.waitlistTitle}>
        WAIT LIST
      </Typography>

      {/* Empty State - Commented out for now */}
      {/* <div className={styles.waitlistImageContainer}>
        <Image
          src="/images/png/watchImage_01.png"
          alt="Waitlist"
          width={600}
          height={800}
          className={styles.waitlistImage}
          priority
        />
      </div>

      <div className={styles.waitlistEmptyBox}>
        <Typography align="left" variant="p" className={styles.emptyText}>
          You are currently not on a wait list.
          <br />
          To be added to a wait list for a product please contact us on
        </Typography>

        <div className={styles.contactIcons}>
          <a href="mailto:info@seddiqi.com" className={styles.iconLink}>
            <div className={styles.iconContainer}>
              <MailIcon className={styles.icon} />
            </div>
          </a>
          <a href="tel:+97145119999" className={styles.iconLink}>
            <div className={styles.iconContainer}>
              <PhoneIcon className={styles.icon} />
            </div>
          </a>
          <a href="https://wa.me/97145119999" target="_blank" rel="noopener noreferrer" className={styles.iconLink}>
            <div className={styles.iconContainer}>
              <WhatsappIcon className={styles.icon} strokeColor="#464F4A" />
            </div>
          </a>
        </div>
      </div> */}

      {waitlistItems.length > 0 ? (
        <>
          <div className={styles.waitlistGrid}>
            {waitlistItems.map((item) => (
              <div key={item.id} className={styles.waitlistCard}>
                <div className={styles.cardImageContainer}>
                  <Image
                    src={item.image}
                    alt={item.brand}
                    width={200}
                    height={250}
                    className={styles.cardImage}
                  />
                </div>
                <div className={styles.cardDetails}>
                  <Typography align="left" variant="p" className={styles.brand}>
                    {item.brand}
                  </Typography>
                  <Typography align="left" variant="p" className={styles.model}>
                    {item.model}
                  </Typography>
                  <Typography align="left" variant="p" className={styles.price}>
                    {formatCurrency(item.price, item.currency).replace(/,/g, "'")}
                  </Typography>
                  <button
                    className={styles.cancelButton}
                    onClick={() => handleCancelRequest(item.id)}
                  >
                    CANCEL REQUEST
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          <div className={styles.viewAllContainer}>
            <Button
              clickHandler={handleViewAll}
              className={styles.viewAllButton}
              title="VIEW ALL"
              isLink={false}
              type="solid"
              color="black_dark"
            />
          </div>
        </>
      ) : (
        <div className={styles.waitlistEmptyBox}>
          <Typography align="left" variant="p" className={styles.emptyText}>
            You are currently not on a wait list.
            <br />
            To be added to a wait list for a product please contact us on
          </Typography>

          <div className={styles.contactIcons}>
            <a href="mailto:info@seddiqi.com" className={styles.iconLink}>
              <div className={styles.iconContainer}>
                <MailIcon className={styles.icon} />
              </div>
            </a>
            <a href="tel:+97145119999" className={styles.iconLink}>
              <div className={styles.iconContainer}>
                <PhoneIcon className={styles.icon} />
              </div>
            </a>
            <a href="https://wa.me/97145119999" target="_blank" rel="noopener noreferrer" className={styles.iconLink}>
              <div className={styles.iconContainer}>
                <WhatsappIcon className={styles.icon} strokeColor="#464F4A" />
              </div>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default Waitlists;

