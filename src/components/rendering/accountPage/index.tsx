import React, { useEffect, useRef, useState } from "react";
import styles from "./accountPage.module.scss";
import { CloseIcon, DeleteIcon, MapIcon } from "@assets/images/svg";
import { Loader } from "@components/module";
import Button from "@components/module/button";
import MyProfile from "../myProfile";
import Bookings from "../bookings";
import MyFavourites from "../myFavourites";
import Orders from "../orders";
import Waitlists from "../waitlists";
import { useDeviceWidth } from "@utils/useCustomHooks";
import PopupMessage from "../popupMessage";
import { logoutCustomer } from "@utils/sfcc-connector/dataService";
import logger, { ERROR_MESSAGES } from "@utils/logger";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/router";


const AccountPage = () => {
  const [isDesktop] = useDeviceWidth();
  const [activeComponent, setActiveComponent] = useState(!isDesktop ? "MyProfile" : "");
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [mobileSectionClick, setMobileSectionClick] = useState(false); //This is used only for mobile screen
  const [isShowing, setIsShowing] = useState(false); //This is used only for mobile screen
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/auth"); // redirect if user is not logged in
    }
  }, [status, router]);

  if (status === "loading") {
    return <Loader />; // show loader while session is being fetched
  }

  if (!session) {
    return null; // return nothing while redirecting
  }

  const userSession = session.user;

  const renderComponent = () => {
    switch (activeComponent) {
      case "MyProfile":
        default:
        return <MyProfile handleDashboardClick={handleDashboardClick} isShowing={isShowing} />;
      case "Bookings":
        return <Bookings handleDashboardClick={handleDashboardClick} isShowing={isShowing} />;
      case "MyFavourites":
        return <MyFavourites handleDashboardClick={handleDashboardClick} isShowing={isShowing} />;
      case "Orders":
        return <Orders user={user} token={token} onDataChange={() => {}} />;
      case "Waitlists":
        return <Waitlists user={user} token={token} onDataChange={() => {}} />;
    }
  };

  //This is for mobile only
  const handleDashboardClick = (component, booleanVal) => {
    if(component === ""){
      setTimeout(() => {
        setActiveComponent(component);
      }, 299);
    }
    else{
      setActiveComponent(component);
    }
    

    setTimeout(() => {
      setMobileSectionClick(prevState => !prevState);

      if(!isShowing){
        setIsShowing(prevState => !prevState);
      }
      else{
        setTimeout(() => {
          setIsShowing(prevState => !prevState);
        }, 299);
      }
    }, 1);
  };

  const handleSignOut = async () => {
    try {
      const salesforceResponse = await logoutCustomer({ 
        method: "POST", 
        userData: JSON.stringify({ refreshToken: userSession.refreshToken }),
      });

      if (!salesforceResponse.isError) {
        await signOut();
      }
    } catch (error) {
      logger.error(ERROR_MESSAGES.AUTHENTICATION.LOGOUT, error);
    }
  };

  return (
    <>
      <div className={styles.accountPageContainer}>

        <div className={styles.welcomeMessage}>
          <h1 className={styles.title}>Welcome, {userSession?.firstName}</h1>
          <p className={styles.description}>
            Welcome your Seddiqi Dashboard, where your journey towards horological
            excellence begins! We invite you to immerse yourself.
          </p>
        </div>

        <div className={`${styles.sectionContainer} ${mobileSectionClick === true ? styles.isClicked : ""}`}>
          <div className={`${styles.leftContainer} ${styles.leftContainerMobile} ${!isShowing ? styles.isShowing : ""}`}>
            <div className={styles.welcomeMessage}>
              <h1 className={styles.title}>Welcome, {userSession?.firstName}</h1>
              <p className={styles.description}>
                Welcome your Seddiqi Dashboard, where your journey towards horological
                excellence begins! We invite you to immerse yourself.
              </p>
            </div>

            <div
              className={`${styles.navButton} ${
                activeComponent === "MyProfile" ? styles.activeButton : ""
              } ${styles.myProfile}`}
              onClick={() => handleDashboardClick("MyProfile", mobileSectionClick)}
              role="button" 
            >
              My Profile
            </div>
            <div
              className={`${styles.navButton} ${
                activeComponent === "Bookings" ? styles.activeButton : ""
              } ${styles.bookings}`}
              onClick={() => handleDashboardClick("Bookings", mobileSectionClick)}
              role="button"  
            >
              Bookings
            </div>
            <div
              className={`${styles.navButton} ${
                activeComponent === "MyFavourites" ? styles.activeButton : ""
              } ${styles.myFavourites}`}
              onClick={() => handleDashboardClick("MyFavourites", mobileSectionClick)}
              role="button"  
            >
              My Favourites
            </div>
            <div
              className={`${styles.navButton} ${
                activeComponent === "Orders" ? styles.activeButton : ""
              } ${styles.orders}`}
              onClick={() => handleDashboardClick("Orders", mobileSectionClick)}
              role="button"  
            >
              Orders
            </div>
            <div
              className={`${styles.navButton} ${
                activeComponent === "Waitlists" ? styles.activeButton : ""
              } ${styles.waitlists}`}
              onClick={() => handleDashboardClick("Waitlists", mobileSectionClick)}
              role="button"  
            >
              Waitlists
            </div>

            <Button
              clickHandler={handleSignOut}
              className={styles.logoutButton}
              title="Logout"
              isLink={false}
              type="solid"
              color="black_dark"
            />

            {/* Help Section */}
            <div className={styles.helpSection}>
              <p className={styles.helpTitle}>Need help?</p>
              <p className={styles.helpDescription}>
                Feel free to contact us on our Customer service
              </p>

              <div className={styles.iconsContainer}>
                <MapIcon />
                <MapIcon />
                <MapIcon />
              </div>
            </div>
          </div>
          
          {/* This is for desktop */}
          <div className={styles.leftContainer}>
            <div
              className={`${styles.navButton} ${
                activeComponent === "MyProfile" ? styles.activeButton : ""
              } ${styles.myProfile}`}
              onClick={() => setActiveComponent("MyProfile")}
              role="button" 
            >
              My Profile
            </div>
            <div
              className={`${styles.navButton} ${
                activeComponent === "Bookings" ? styles.activeButton : ""
              } ${styles.bookings}`}
              onClick={() => setActiveComponent("Bookings")}
              role="button"  
            >
              Bookings
            </div>
            <div
              className={`${styles.navButton} ${
                activeComponent === "MyFavourites" ? styles.activeButton : ""
              } ${styles.myFavourites}`}
              onClick={() => setActiveComponent("MyFavourites")}
              role="button"  
            >
              My Favourites
            </div>
            <div
              className={`${styles.navButton} ${
                activeComponent === "Orders" ? styles.activeButton : ""
              } ${styles.orders}`}
              onClick={() => setActiveComponent("Orders")}
              role="button"  
            >
              Orders
            </div>
            <div
              className={`${styles.navButton} ${
                activeComponent === "Waitlists" ? styles.activeButton : ""
              } ${styles.waitlists}`}
              onClick={() => setActiveComponent("Waitlists")}
              role="button"  
            >
              Waitlists
            </div>

            <Button
              clickHandler={() => console.log("")}
              className={styles.logoutButton}
              title="Logout"
              isLink={false}
              type="solid"
              color="black_dark"
            />

            {/* Help Section */}
            <div className={styles.helpSection}>
              <p className={styles.helpTitle}>Need help?</p>
              <p className={styles.helpDescription}>
                Feel free to contact us on our Customer service
              </p>

              <div className={styles.iconsContainer}>
                <MapIcon />
                <MapIcon />
                <MapIcon />
              </div>
            </div>
          </div>

          <div className={`${styles.rightContainer}`}>
            {renderComponent()}
          </div>
        </div>
      </div>

      {/* <PopupMessage showPopup={true} haveButton={true} submitButtonText={"Save"} cancelButtonText={"Cancel"}>
        <div className={styles.popupMessageContainer}>
          <div className={styles.topContents}>
            <DeleteIcon />

            <p>Are you sure you want to<br />delete your account?</p>
          </div>
        </div>
      </PopupMessage> */}
    </>
  );
};

export default AccountPage;
