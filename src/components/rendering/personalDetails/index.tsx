import React, { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import styles from "./personalDetails.module.scss";
import { Button, Loader, Typography } from "@components/module";
import ArrowRight2 from "@assets/images/svg/ArrowRight2";
import ReactPhoneInput, { parsePhoneNumber } from "react-phone-number-input"; // Import react-phone-number-input
import 'react-phone-number-input/style.css'; // Import the default styles
import { updateCustomer, updateCustomerPassword } from "@utils/sfcc-connector/dataService";
import InputField from "@components/module/inputField";
import {
  passwordCriteria,
  validateConfirmEmail,
  validateCurrentPassword,
  validateConfirmPassword,
  validateEmail,
  validateFirstName,
  validateLastName,
  validatePassword,
  validatePhone,
  validateTitle,
} from "@utils/helpers/validations";
import { SignUpFormErrors } from "@utils/models";
import PasswordValidator from "@components/module/authenticaion/passwordValidator";
import { useSession, signOut } from "next-auth/react";
import { useDictionary } from "@contexts/dataDictionaryContext";

const PersonalDetails = ({handleSecondLevelClick, showSecondLevel}) => {
  const dictionary = useDictionary();

  const { data: session, update } = useSession();
  const userSession = session?.user;
  const [salutation, setSalutation] = useState(userSession.salutation || 'Mr.');
  const [email, setEmail] = useState<string>(userSession.email || '');
  const [confirmEmail, setConfirmEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [firstName, setFirstName] = useState<string>(userSession.firstName || '');
  const [lastName, setLastName] =useState<string>(userSession.lastName || '');
  const [title, setTitle] = useState<string>(userSession.salutation || 'Mr.');
  const [errors, setErrors] = useState<SignUpFormErrors>({});
  //const [phone, setPhone] = useState<string>("");
  const [areaCode, setAreaCode] = useState(userSession.phoneMobile?.split(" ")[0] || '+971');
  const [phone, setPhone] = useState(userSession.phoneMobile?.split(" ")[1] || '');
  const [reactPhoneValue, setReactPhoneValue] = useState(areaCode);
  const [passwordValidations, setPasswordValidations] = useState({
    length: false,
    uppercase: false,
    number: false,
    specialChar: false,
  });
  const [selectedInterests, setSelectedInterests] = useState<string[]>(() => {
    return Array.isArray(userSession?.c_interests) ? userSession.c_interests : [];
  });
  const [currentPassword, setCurrentPassword] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  
  //console.log("userSession: ", userSession);
  // console.log("userInfo3: ", userInfo);
  // console.log("tokenInfo3: ", tokenInfo);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    switch (name) {
      case "email":
        setEmail(value);
        setErrors((prev) => ({ ...prev, email: validateEmail(value) }));
        break;
      case "confirmEmail":
        setConfirmEmail(value);
        setErrors((prev) => ({
          ...prev,
          confirmEmail: validateConfirmEmail(email, value),
        }));
        break;
      case "password":
        setPassword(value);
        setPasswordValidations({
          length: passwordCriteria.length(value),
          uppercase: passwordCriteria.uppercase(value),
          number: passwordCriteria.number(value),
          specialChar: passwordCriteria.specialChar(value),
        });
        setErrors((prev) => ({ ...prev, password: validatePassword(value) }));
        break;
      case "confirmPassword":
        setConfirmPassword(value);
        setErrors((prev) => ({
          ...prev,
          confirmPassword: validateConfirmPassword(password, value),
        }));
        break;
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
      case "currentPassword":
        setCurrentPassword(value);
        setErrors((prev) => ({ ...prev, currentPassword: validateCurrentPassword(value) }));
        break;
      default:
        break;
    }
  };

  const validateForm = (): boolean => {
    setErrors({
      email: validateEmail(email),
      // confirmEmail: validateConfirmEmail(email, confirmEmail),
      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
      firstName: validateFirstName(firstName),
      lastName: validateLastName(lastName),
      //phone: validatePhone(phone),
      title: validateTitle(title),
    });

    return !Object.values(errors).some((error) => error !== "");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
  };


  const handlePersonInfoChanges = async () => {
    setIsLoading(true);

    try {
      const fullPhone = [areaCode, phone].filter(Boolean).join(" ");

      const userData = {
        salutation: salutation,
        firstName: firstName,
        lastName: lastName,
        email: email,
        phone: fullPhone
      }

      const response = await updateCustomer({
        userData: userData,
        method: "PATCH",
        customerId: userSession.customerId,
        access_token: userSession.accessToken,
      });

      const result = await response.json?.() ?? response; // handles both raw fetch and parsed cases

      if (!result.isError) {
        console.log("Customer updated successfully:", result.response);
        // Optional: update session user data locally if using next-auth
        await update({ user: { ...session.user, ...userData } });
      } else {
        console.error("Failed to update customer:", result);
      }

    } catch (error) {
      console.error("Error updating customer", error);
    }finally {
      setIsLoading(false);
    }
  };

  const handleInterestChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target;
  
    const updatedInterests = checked
      ? [...selectedInterests, value]
      : selectedInterests.filter((item) => item !== value);
  
    setSelectedInterests(updatedInterests);
  
    setIsLoading(true);
    try {
      const userData = { interests: updatedInterests };
      const response = await updateCustomer({
        userData,
        method: "PATCH",
        customerId: userSession.customerId,
        access_token: userSession.accessToken,
      });
  
      const result = await response.json?.() ?? response;
  
      if (!result.isError) {
        console.log("Customer interests updated successfully:", result.response);
        await update({ user: { ...session.user, c_interests: updatedInterests } });
      } else {
        console.error("Failed to update customer interests:", result);
      }
    } catch (error) {
      console.error("Error updating customer interests", error);
    } finally {
      setIsLoading(false);
    }
  };

  const userInterestCheckboxes = useMemo(() => {
    if (!dictionary?.['userInterest']) return null;
  
    return dictionary['userInterest'].map(
      (item: { interest: string }, index: number) => {
        const label = item.interest;
        const id = label.toLowerCase().replace(/\s+/g, "-");
  
        return (
          <label key={index}>
            <input
              type="checkbox"
              id={id}
              name="my-interests"
              value={label}
              checked={selectedInterests.includes(label)}
              onChange={handleInterestChange}
            />
            {label}
          </label>
        );
      }
    );
  }, [dictionary?.['userInterest'], selectedInterests]);


  const handlePasswordChange = async () => {
    if (!currentPassword || !password || !confirmPassword) {
      console.error("All password fields are required");
      return;
    }
  
    if (password !== confirmPassword) {
      console.error("Passwords do not match");
      setErrors((prev) => ({
        ...prev,
        confirmPassword: "Passwords do not match",
      }));
      return;
    }
  
    setIsLoading(true);
  
    try {
      const userData = {
        currentPassword: currentPassword,
        password: password,
      };
  
      const response = await updateCustomerPassword({
        userData,
        method: "PUT",
        customerId: userSession.customerId,
        access_token: userSession.accessToken,
      });
  
      const result = await response.json?.() ?? response;
  
      if (!result.isError) {
        console.log("Password updated successfully:", result.response);
        await update({ user: { ...session.user } });
        // Optional: clear the password fields
        setCurrentPassword("");
        setPassword("");
        setConfirmPassword("");
      } else {
        console.error("Failed to update password:", result);
      }
    } catch (error) {
      console.error("Error updating password", error);
    } finally {
      setIsLoading(false);
    }
  };
  

  return (
    <div className={`${styles.personalDetailsContainer} ${showSecondLevel ? styles.isShowing : ""}`}>
      {isLoading && <Loader />} 

      <ul className={styles.breadcrumbs}>
        <li onClick={() => handleSecondLevelClick("", false)}>
          My Profile
        </li>
        <li className={styles.active}>
          Profile Details
        </li>
      </ul>

      <button className={styles.backButton} onClick={() => handleSecondLevelClick("", false)}><span>Back to My Profile</span></button>

      <Typography align="left" variant="h2" className={styles.mainTitle}>
        Personal Details
      </Typography>

      <div className={styles.detailsContainer}>
        <Typography align="left" variant="h2" className={styles.detailsTitle}>
          Personal Information
        </Typography>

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

            <div className={`${styles.inputs} ${styles.phoneInputs}`}>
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
            </div>
          </div>
        </div>

        {/* <div className={styles.inputsWrapper}>
          <div className={styles.inputsContainer}>
            <div className={styles.inputs}>
              <label>Title*</label>

              <div className={styles.selectContainer}>
                <select 
                  name="salutation" 
                  id="salutation"
                  value={salutation}
                  onChange={(e) => setSalutation(e.target.value)}
                >
                  <option value="Mr.">Mr.</option>
                  <option value="Mrs.">Mrs.</option>
                  <option value="Ms.">Ms.</option>
                </select>
              </div>
              
            </div>
          </div>

          <div className={styles.inputsContainer}>
            <div className={styles.inputs}>
            <InputField
              type="text"
              name="lastName"
              value={lastName}
              onChange={handleInputChange}
              label="Last Name"
              errorMessage={errors.lastName}
              required
            />
            </div>

            <div className={styles.inputs}>
              <label>Last Name*</label>
              <input 
                type="text" 
                name="lastName" 
                value={lastName} 
                onChange={(e) => setLastName(e.target.value)}
                className={styles.text} />
            </div>
          </div>

          <div className={styles.inputsContainer}>
            <div className={styles.inputs}>
              <label>Email*</label>
              <input 
                type="email" 
                name="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
                className={styles.text} />
            </div>

            <div className={`${styles.inputs} ${styles.phoneInputs}`}>
              <ReactPhoneInput
                international
                defaultCountry="AE" // Set default country code
                value={areaCode} // Bind the state to the input value
                onChange={setAreaCode} // Update the phone number state when the input changes
                className={styles.text} // Use the same styles as other inputs
                placeholder="Enter your phone number"
              />

              <input 
                type="number" 
                name="phone" 
                value={phoneNumber} 
                onChange={(e) => setPhoneNumber(e.target.value)}
                className={styles.text} />
            </div>
          </div>
        </div> */}
      </div>

      <Button
        clickHandler={handlePersonInfoChanges}
        className={styles.saveChangesButton}
        title="Save Changes"
        isLink={false}
        type="solid"
        color="white"
      />

      <div className={styles.detailsContainer}>
        <Typography align="left" variant="h2" className={styles.detailsTitle}>
          My Interest
        </Typography>

        <div className={styles.checkboxes}>
          {userInterestCheckboxes}
        </div>
      </div>

      <div className={styles.detailsContainer}>
        <Typography align="left" variant="h2" className={styles.detailsTitle}>
          Change Password
        </Typography>

        <div className={styles.inputsWrapper}>
          <form className={styles.inputsContainer}>
            <div className={`${styles.inputs} ${styles.full}`}>
              <InputField
                type="password"
                showLabel={true}
                name="currentPassword"
                value={currentPassword}
                onChange={handleInputChange}
                label="Current Password"
                errorMessage={errors.currentPassword}
                required
              />
            </div>

            <div className={styles.inputs}>
              <InputField
                type="password"
                showLabel={true}
                name="password"
                value={password}
                onChange={handleInputChange}
                label="Password"
                errorMessage={errors.password}
                required
              />
              {/* <PasswordValidator password={password} validations={passwordValidations} /> */}
            </div>

            <div className={styles.inputs}>
              <InputField
                type="password"
                showLabel={true}
                name="confirmPassword"
                value={confirmPassword}
                onChange={handleInputChange}
                label="Confirm Password"
                errorMessage={errors.confirmPassword}
                required
              />
            </div>
          </form>
        </div>
      </div>

      <Button
        clickHandler={handlePasswordChange}
        className={styles.saveChangesButton}
        title="Save Changes"
        isLink={false}
        type="solid"
        color="white"
      />
    </div>
  );
};

export default PersonalDetails;
