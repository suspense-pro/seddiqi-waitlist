import React, { useEffect, useState } from "react";
import styles from "./myProfile.module.scss";
import { Button, Loader, Typography } from "@components/module";
import Newsletter from "../newsletter";
import ArrowRight2 from "@assets/images/svg/ArrowRight2";
import PersonalDetails from "../personalDetails";
import AddressBook from "../addressBook";
import { useDeviceWidth } from "@utils/useCustomHooks";
import AddNewAddress from "../addNewAddress";
import { useSession, signOut } from "next-auth/react";
import { getCustomer, updateCustomer } from "@utils/sfcc-connector/dataService";

const MyProfile = ({handleDashboardClick, isShowing}) => {
  const [isDesktop] = useDeviceWidth();
  const [isSectionClicked, setIsSectionClicked] = useState(false);
  const [sectionToShow, setSectionToShow] = useState(isDesktop ? "personalDetails" : "");
  const [showSecondLevel, setShowSecondLevel] = useState(false);
  const [showThirdLevel, setShowThirdLevel] = useState(false);
  const [showProfileSection, setShowProfileSection] = useState(true);
  const { data: session, update } = useSession();
  const userSession = session?.user;
  const [isLoading, setIsLoading] = useState(false);
  const [preferences, setPreferences] = useState({
    emailPreference: false,
    phonePreference: false,
    whatsappPreference: false,
  });
  
  useEffect(() => {
    if (userSession) {
      setPreferences({
        emailPreference: userSession.c_emailPreference || false,
        phonePreference: userSession.c_phonePreference || false,
        whatsappPreference: userSession.c_whatsappPreference || false,
      });
    }
  }, [userSession]);

  console.log("userSession: ", userSession);
  
  const defaultAddress = userSession?.addresses?.find(address => address.preferred === true);

  //This is the click to go to the next section
  const handleSectionClick = (component, booleanVal) => {
    setSectionToShow(component);

    setTimeout(() => {
      setIsSectionClicked(prevState => !prevState);
    }, 1);

    setTimeout(() => {
      setShowSecondLevel(prevState => !prevState);
      setShowProfileSection(false);
    }, 300);
  };

  //This is the click to go back to the dashboard
  const handleSecondLevelClick = (component, booleanVal) => {
    setIsSectionClicked(booleanVal);
    setShowProfileSection(true);

    setTimeout(() => {
      setSectionToShow(component);
      setShowSecondLevel(prevState => !prevState);
      setShowThirdLevel(false);
    }, 300);
  };

  //This is the click to go back to the dashboard
  const handleThirdLevelClick = () => {
    setTimeout(() => {
      setShowThirdLevel(prevState => !prevState);
    }, 300);
  };

  // Handle preference update with loader
  const handlePreferenceChange = async (e) => {
    const { name, checked } = e.target;
  
    // Optimistically update UI
    setPreferences(prev => ({ ...prev, [name]: checked }));
    setIsLoading(true);
  
    try {
      const response = await updateCustomer({
        userData: { [name]: checked },
        method: "PATCH",
        customerId: userSession.customerId,
        access_token: userSession.accessToken,
      });
  
      if (!response.isError) {
        const updatedUser = { ...session.user, [name]: checked };
        await update({ user: updatedUser });
      } else {
        console.error("Failed to update preferences:", response);
        // rollback in case of error
        setPreferences(prev => ({ ...prev, [name]: !checked }));
      }
    } catch (error) {
      console.error("Error updating preferences:", error);
      setPreferences(prev => ({ ...prev, [name]: !checked }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`${styles.accountDetailsContainer} ${
        isSectionClicked ? styles.haveSecondLevel : ""
      } ${showThirdLevel ? styles.haveThirdLevel : ""}`}
    >
      {isLoading && <Loader />} 

      <div
        className={`${styles.myProfileContainer} ${
          showProfileSection ? styles.profileSectionShowing : ""
        } ${(isShowing && !showSecondLevel) ? styles.isShowing : ""}`}
      >
        <button className={styles.backButton} onClick={() => handleDashboardClick("", false)}>
          <span>Back to Dashboard</span>
        </button>

        <Typography align="left" variant="h2" className={styles.profileTitle}>
          My Profile
        </Typography>

        {/* --- PERSONAL DETAILS --- */}
        <div className={styles.personalDetails}>
          <button className={styles.sectionHeader} onClick={() => handleSectionClick("personalDetails", showSecondLevel)}>
            <Typography align="left" variant="h2" className={styles.sectionTitle}>
              Personal Details
            </Typography>
            <ArrowRight2 className={styles.arrowIcon} />
          </button>

          <div className={styles.details}>
            <p>{userSession?.salutation} {userSession?.firstName} {userSession?.lastName}</p>
            <p>{userSession?.email}</p>
            <p>{userSession?.phoneMobile}</p>
          </div>
        </div>

        {/* --- CONTACT PREFERENCES --- */}
        <div className={styles.contactPreferences}>
          <Typography align="left" variant="h2" className={styles.sectionTitle}>
            Contact Preferences
          </Typography>
          <div className={styles.checkboxes}>
            <label>
              <input
                type="checkbox"
                name="emailPreference"
                checked={preferences.emailPreference}
                disabled={isLoading} // 👈 disable while loading
                onChange={handlePreferenceChange}
              />
              Email
            </label>
            <label>
              <input
                type="checkbox"
                name="phonePreference"
                checked={preferences.phonePreference}
                disabled={isLoading}
                onChange={handlePreferenceChange}
              />
              Phone
            </label>
            <label>
              <input
                type="checkbox"
                name="whatsappPreference"
                checked={preferences.whatsappPreference}
                disabled={isLoading}
                onChange={handlePreferenceChange}
              />
              Whatsapp
            </label>
          </div>
        </div>

        {/* --- ADDRESS BOOK --- */}
        <div className={styles.addressBook}>
          <button className={styles.sectionHeader} onClick={() => handleSectionClick("addressBook", isSectionClicked)}>
            <Typography align="left" variant="h2" className={styles.addressTitle}>
              Address Book
            </Typography>
            <ArrowRight2 className={styles.arrowIcon} />
          </button>

          {userSession?.addresses ? (
            defaultAddress ? (
              <div className={`${styles.details} ${styles.addressDetails}`}>
                <p>{userSession?.addresses[0].addressId}</p>
                <p>{userSession?.addresses[0].address1}</p>
                <p>{userSession?.addresses[0].address2}</p>
                <p>{userSession?.addresses[0].city}</p>
                <p>{userSession?.addresses[0].phone}</p>
              </div>
            ) : (
              ""
            )
          ) : (
            ""
          )}
        </div>

        {/* --- LOGOUT BUTTON --- */}
        <Button
          clickHandler={() => signOut()}
          className={styles.logoutButton}
          title="Logout"
          isLink={false}
          type="solid"
          color="black_dark"
        />

        <Newsletter />
      </div>

      {sectionToShow === "personalDetails" ? (
        <PersonalDetails handleSecondLevelClick={handleSecondLevelClick} showSecondLevel={showSecondLevel} />
      ) : sectionToShow === "addressBook" ? (
        <AddressBook
          handleSecondLevelClick={handleSecondLevelClick}
          handleThirdLevelClick={handleThirdLevelClick}
          showSecondLevel={showSecondLevel}
          showThirdLevel={showThirdLevel}
        />
      ) : (
        ""
      )}

      <AddNewAddress
        handleSecondLevelClick={handleSecondLevelClick}
        handleThirdLevelClick={handleThirdLevelClick}
        showSecondLevel={showSecondLevel}
        showThirdLevel={showThirdLevel}
      />
    </div>
  );
};

export default MyProfile;
