import React, { useContext, useEffect, useRef, useState } from "react";
import Image from "@components/module/image";
import {
  AccountIcon,
  CalendarIcon,
  CloseIconV2,
  MapIcon,
  PhoneIcon,
  SearchIcon,
} from "@assets/images/svg";
import styles from "./MobileHeaderNavbar.module.scss";
import { HeaderContext } from "@contexts/headerContext";
import { MobileHeaderNavbarProps } from "@utils/models";
import Link from "next/link";
import PhoneIconNoBorder from "@assets/images/svg/PhoneIconNoBorder";
import { useSearchContext } from "@contexts/searchContext";
import { Search } from "@components/module";
import classNames from "classnames";

const MobileHeaderNavbar: React.FC<MobileHeaderNavbarProps> = ({
  toggleMenu,
  menuOpen,
}) => {
  const { headerData } = useContext(HeaderContext);
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const { openSearch, closeSearch } = useSearchContext();

  const openSearchPopup = () => {
    setIsPopupVisible(true);
    openSearch();
  };

  const closeSearchPopup = () => {
    setIsPopupVisible(false);
    closeSearch();
  };

  if (!headerData) return null;

  return (
    <>
      <div className={styles.mobileHeader}>
        <div
          className={classNames(
            styles.mobileHeaderContainer,
            isPopupVisible && styles.mobileHeaderLogoCenter
          )}
        >
          {!isPopupVisible && (
            <div className={styles.menuIcon} onClick={toggleMenu}>
              <div
                className={`${styles.hamBurger} ${
                  menuOpen ? styles.hamburgerCross : ""
                }`}
              />
              <Link href="/profile">
                <AccountIcon fill="#" />
              </Link>
            </div>
          )}
          <Link className={styles.mobileLogoWrap} href={"/"}>
            <Image
              className={styles.centerLogo}
              image={headerData?.content?.logoSymbol?.image?.image}
              imageAltText={"Seddiqi Logo"}
            />
          </Link>
          {isPopupVisible && (
            <div onClick={closeSearchPopup} className={styles.closeIcon}>
              <CloseIconV2 className={styles.closeIcon} />
            </div>
          )}
          {!isPopupVisible && (
            <div className={styles.rightIcons}>
              <div onClick={() => openSearchPopup()}>
                <SearchIcon fill="#" />
              </div>
              <Link target="_blank" href="/book-an-appointment">
                <CalendarIcon fill="#" />
              </Link>
            </div>
          )}
        </div>
      </div>
      <div
        className={`${styles.drawerStyle} ${
          isPopupVisible ? styles.visible : ""
        }`}
      >
        <Search closeSearch={closeSearchPopup}></Search>
      </div>
    </>
  );
};

export default MobileHeaderNavbar;
