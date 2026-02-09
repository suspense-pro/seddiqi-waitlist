import React, { ChangeEvent, useEffect, useState } from "react";
import styles from "./addNewAddress.module.scss";
import { Button, Typography } from "@components/module";
import ArrowRight2 from "@assets/images/svg/ArrowRight2";
import ReactPhoneInput from "react-phone-number-input"; // Import react-phone-number-input
import 'react-phone-number-input/style.css'; // Import the default styles
import { DeleteIcon, EditIcon } from "@assets/images/svg";
import { useSession, signOut } from "next-auth/react";
import { SignInFormErrors, SignUpFormErrors } from "@utils/models";
import { validateEmail, validateDescription, validateFirstName, validateLastName, validatePhone, validateTitle } from "@utils/helpers/validations";
import InputField from "@components/module/inputField";

const AddNewAddress = ({handleSecondLevelClick, handleThirdLevelClick, showSecondLevel, showThirdLevel}) => {
  const { data: session, update } = useSession();
  const userSession = session?.user;
  const [salutation, setSalutation] = useState(userSession?.salutation || 'Mr.');
  const [firstName, setFirstName] = useState(userSession?.firstName || '');
  const [lastName, setLastName] = useState(userSession?.lastName || '');
  const [email, setEmail] = useState(userSession?.email || '');
  const [title, setTitle] = useState<string>(userSession.salutation || 'Mr.');
  const [addressLine1, setAddressLine1] = useState('');
  const [areaCode, setAreaCode] = useState(userSession.phoneMobile?.split(" ")[0] || '+971');
  const [phone, setPhone] = useState(userSession.phoneMobile?.split(" ")[1] || '');
  const [reactPhoneValue, setReactPhoneValue] = useState(areaCode);
  const [errors, setErrors] = useState<SignUpFormErrors>({});

  //console.log("userSession: ", userSession);

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    setErrors((prev) => ({ ...prev, email: validateEmail(value) }));
  };

  const handleAddressLine1Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setAddressLine1(value);
    setErrors((prev) => ({ ...prev, email: validateDescription(value) }));
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
  
      switch (name) {
        case "firstName":
          setFirstName(value);
          setErrors((prev) => ({ ...prev, firstName: validateFirstName(value) }));
          break;
        case "lastName":
          if (/\d/.test(value)) {
            setErrors((prev) => ({ ...prev, lastName: "Last Name should not contain numbers." }));
          } else {
            setLastName(value);
            setErrors((prev) => ({ ...prev, lastName: validateLastName(value) }));
          }
          break;
        case "phone":
          if (/^\d*$/.test(value) && value.length <= 10) {
            setPhone(value);
            setErrors((prev) => ({ ...prev, phone: validatePhone(value) }));
          }
          break;
        case "title":
          setTitle(value);
          setErrors((prev) => ({ ...prev, title: validateTitle(value) }));
          break;
        case "address1":
            setTitle(value);
            setErrors((prev) => ({ ...prev, title: validateDescription(value) }));
            break;
        default:
          break;
      }
    };
  
  
  return (
    <div className={`${styles.addNewAddressContainer} ${(showSecondLevel && showThirdLevel) ? styles.isShowing : ""}`}>
      <ul className={styles.breadcrumbs}>
        <li onClick={() => handleSecondLevelClick("", false)}>
          My Profile
        </li>
        <li onClick={() => handleThirdLevelClick("", false)}>
          Address Book
        </li>
        <li className={styles.active}>
          Add New Address
        </li>
      </ul>

      <button className={styles.backButton} onClick={() => handleSecondLevelClick("", false)}><span>Back to My Profile</span></button>

      <Typography align="left" variant="h2" className={styles.mainTitle}>
        Add New Address
      </Typography>

      <form className={styles.detailsContainer}>
        <div className={styles.inputsWrapper}>
            <div className={styles.inputsContainer}>
              <div className={`${styles.inputs}`}>
                <div className={styles.selectContainer}>
                  <InputField
                    name="title"
                    showLabel={true}
                    label="Title"
                    value={title}
                    onChange={handleInputChange}
                    options={["Mr", "Mrs", "Ms"]}
                    errorMessage={errors.title}
                    required
                    optionFull={true}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className={styles.inputsWrapper}>
          <div className={styles.inputsContainer}>
            <div className={styles.inputs}>
              <InputField
                type="text"
                showLabel={true}
                name="firstName"
                value={firstName}
                onChange={handleInputChange}
                label="First Name"
                errorMessage={errors.firstName}
                required
              />
            </div>

            <div className={styles.inputs}>
              <InputField
                type="text"
                showLabel={true}
                name="lastName"
                value={lastName}
                onChange={handleInputChange}
                label="Last Name"
                errorMessage={errors.lastName}
                required
              />
            </div>
          </div>

          <div className={styles.inputsContainer}>
            <div className={styles.inputs}>
              <InputField
                type="text"
                showLabel={true}
                name="email"
                value={email}
                onChange={handleInputChange}
                label="Email"
                errorMessage={errors.email}
                required
              />
            </div>

            <div className={styles.inputs}>
              <InputField
                type="text"
                showLabel={true}
                name="address1"
                value={"Address Line 1"}
                onChange={handleInputChange}
                label="Address Line 1"
                errorMessage={errors.address1}
                required
              />
            </div>

            {/* <div className={`${styles.inputs} ${styles.phoneInputs}`}>
              <ReactPhoneInput
                international
                defaultCountry="AE" // Set default country code
                value={reactPhoneValue}
                onChange={(value) => {
                  if (!value) {
                    setAreaCode('+971'); // fallback to default
                    return;
                  }
              
                  // Keep only the area code
                  const digitsOnly = value.replace(/\D/g, '');
                  // For AE, area code is always 971
                  setAreaCode(`+${digitsOnly}`); 
                }}
                className={styles.text} // Use the same styles as other inputs
                placeholder="+971"
              />

              <InputField
                type="text"
                showLabel={false}
                name="phone"
                value={phone}
                onChange={handleInputChange}
                label="Phone"
                errorMessage={errors.phone}
              />
            </div> */}
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddNewAddress;
