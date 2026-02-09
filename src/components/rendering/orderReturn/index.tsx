import React, { useState, ChangeEvent, useEffect } from "react";
import styles from "./orderReturn.module.scss";
import { Typography, Button } from "@components/module";
import InputField from "@components/module/inputField";
import Image from "next/image";
import router from "next/router";
import { ArrowRight, ArrowDown } from "@assets/images/svg";
import { formatCurrency } from "@utils/helpers/formatCurrency";

const OrderReturn = ({ order }) => {
  if (!order) {
    return null;
  }

  const [selectedItems, setSelectedItems] = useState([order.products[0]?.id]);  
  const [returnReasons, setReturnReasons] = useState({});
  const [returnOption, setReturnOption] = useState("PICKUP");
  const [deliveryMethod, setDeliveryMethod] = useState("STANDARD");
  const [sameAsShipping, setSameAsShipping] = useState(true);
  
  // Address form state
  const [firstName, setFirstName] = useState("Mat");
  const [lastName, setLastName] = useState("Harris");
  const [phone, setPhone] = useState("+971 504751234");
  const [email, setEmail] = useState("matharris@gmail.com");
  const [country, setCountry] = useState("United Arab Emirates");
  const [city, setCity] = useState("Dubai");
  const [town, setTown] = useState("Dubai");
  const [zipCode, setZipCode] = useState("00004");
  const [address1, setAddress1] = useState("Concorde Tower, Cluster H, JLT");
  const [address2, setAddress2] = useState("Jumeirah Lakes Towers");

  // Store return state
  const [selectedStore, setSelectedStore] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  // Mock stores data
  const stores = [
    {
      id: "1",
      name: "Messika - Mall of the Emirates",
      location: "Dubai",
      distance: "2.5 km",
      address: "Ahmed Seddiqi, Mall of the Emirates",
      addressLine1: "Al Barsha 1, Dubai",
      addressLine2: "United Arab Emirates",
      timing: {
        weekdays: "Mon.-Sat.: 10:00AM - 8:00PM",
        sunday: "Sun.: 11:00AM - 7:00PM"
      }
    },
    {
      id: "2",
      name: "Ahmed Seddiqi - Mall of the Emirates",
      location: "Dubai",
      distance: "2.5 km",
      address: "Ahmed Seddiqi, Mall of the Emirates",
      addressLine1: "Al Barsha 1, Dubai",
      addressLine2: "United Arab Emirates",
      timing: {
        weekdays: "Mon.-Sat.: 10:00AM - 8:00PM",
        sunday: "Sun.: 11:00AM - 7:00PM"
      }
    },
    {
      id: "3",
      name: "Rolex - The Grand Atrium",
      location: "Dubai",
      distance: "5.2 km",
      address: "Rolex - The Grand Atrium",
      addressLine1: "Dubai",
      addressLine2: "United Arab Emirates",
      timing: {
        weekdays: "Mon.-Sat.: 10:00AM - 8:00PM",
        sunday: "Sun.: 11:00AM - 7:00PM"
      }
    },
    {
      id: "4",
      name: "Patek Philippe - The Dubai Mall",
      location: "Dubai",
      distance: "7.8 km",
      address: "Patek Philippe - The Dubai Mall",
      addressLine1: "Dubai",
      addressLine2: "United Arab Emirates",
      timing: {
        weekdays: "Mon.-Sat.: 10:00AM - 8:00PM",
        sunday: "Sun.: 11:00AM - 7:00PM"
      }
    },
    {
      id: "5",
      name: "Patek Philippe - The Galleria",
      location: "Abu Dhabi",
      distance: "120 km",
      address: "Patek Philippe - The Galleria",
      addressLine1: "Abu Dhabi",
      addressLine2: "United Arab Emirates",
      timing: {
        weekdays: "Mon.-Sat.: 10:00AM - 8:00PM",
        sunday: "Sun.: 11:00AM - 7:00PM"
      }
    }
  ];

   useEffect(() => {
    if (stores.length > 0 && !selectedStore) {
      setSelectedStore(stores[0]);
    }
  }, []);

   const timeSlots = ["10:00", "10:45", "11:30", "12:15", "13:00", "13:45", "14:00", "14:45", "15:30", "16:15", "17:00", "17:45"];

  const handleBackToOrders = () => {
    router.push(`/account/orders/${order.id}`);
  };

  const handleItemToggle = (productId) => {
    setSelectedItems(prev => {
      if (prev.includes(productId)) {
        const newReasons = { ...returnReasons };
        delete newReasons[productId];
        setReturnReasons(newReasons);
        return prev.filter(id => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  };

  const handleReasonChange = (productId, reason) => {
    setReturnReasons(prev => ({
      ...prev,
      [productId]: reason
    }));
  };

  const handleSubmitReturn = () => {
    // Navigate to confirmation page with return data
    const returnData = {
      selectedItems,
      returnReasons,
      returnOption,
      deliveryMethod,
      sameAsShipping,
      selectedStore: returnOption === "STORE" ? selectedStore : null,
      selectedDate: returnOption === "STORE" ? selectedDate : null,
      selectedTime: returnOption === "STORE" ? selectedTime : null,
      addressData: !sameAsShipping ? {
        firstName,
        lastName,
        phone,
        email,
        country,
        city,
        town,
        zipCode,
        address1,
        address2
      } : null
    };

     if (typeof window !== 'undefined') {
      sessionStorage.setItem('returnData', JSON.stringify(returnData));
    }

    router.push(`/account/orders/${order.id}/return/confirmation`);
  };

  const handleAddNewAddress = () => {
    // TODO: Handle add new address
    console.log("Add new address");
  };

  const handleAddressFormChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    switch (name) {
      case "firstName":
        setFirstName(value);
        break;
      case "lastName":
        setLastName(value);
        break;
      case "phone":
        setPhone(value);
        break;
      case "email":
        setEmail(value);
        break;
      case "country":
        setCountry(value);
        break;
      case "city":
        setCity(value);
        break;
      case "town":
        setTown(value);
        break;
      case "zipCode":
        setZipCode(value);
        break;
      case "address1":
        setAddress1(value);
        break;
      case "address2":
        setAddress2(value);
        break;
      default:
        break;
    }
  };

  const formatPrice = (price, currency) => {
    return formatCurrency(price, currency).replace(/,/g, "'");
  };

  const calculateEstimatedTotal = () => {
    return selectedItems.reduce((sum, productId) => {
      const product = order.products.find(p => p.id === productId);
      return sum + (product?.price || 0);
    }, 0);
  };

  const returnReasonsOptions = [
    "Please select",
    "Product damaged",
    "Wrong product received",
    "Product not as described",
    "Changed my mind",
    "Other"
  ];

  const formatOrderDate = (dateString) => {
    // Handle the date string format - "MAY 13, 2023"
    const months = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
    try {
      const date = new Date(dateString);
      const month = months[date.getMonth()];
      const day = date.getDate();
      const year = date.getFullYear();
      return `${month} ${day}, ${year}`;
    } catch (e) {
      return dateString.toUpperCase();
    }
  };

  return (
    <div className={styles.orderReturnContainer}>
      <button className={styles.backButton} onClick={handleBackToOrders}>
        <ArrowRight className={styles.backIcon} />
        <span>Back To Orders</span>
      </button>

      <Typography align="left" variant="h2" className={styles.orderTitle}>
        ORDER #{order.id}
      </Typography>

      {/* Items for Return Section */}
      <div className={styles.section}>
        <Typography align="left" variant="h3" className={styles.sectionTitle}>
          Items for Return
        </Typography>
        <Typography align="left" variant="p" className={styles.orderDateText}>
          Order placed: {formatOrderDate(order.orderPlaced)}
        </Typography>

        <div className={styles.itemsList}>
          {order.products.map((product, index) => {
            const isSelected = selectedItems.includes(product.id);
            return (
              <div key={product.id || index} className={styles.returnItem}>
                <div className={styles.itemCheckbox}>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleItemToggle(product.id)}
                    className={styles.checkbox}
                  />
                </div>
                <div className={styles.itemImageContainer}>
                  <Image
                    src={product.image}
                    alt={product.brand}
                    width={120}
                    height={150}
                    className={styles.itemImage}
                  />
                </div>
                <div className={styles.itemDetails}>
                  <Typography align="left" variant="p" className={styles.itemBrand}>
                    {product.brand}
                  </Typography>
                  <Typography align="left" variant="h4" className={styles.itemName}>
                    {product.model}
                  </Typography>
                  <Typography align="left" variant="p" className={styles.itemReference}>
                    {product.reference}
                  </Typography>
                  <Typography align="left" variant="h4" className={styles.itemPrice}>
                    {formatPrice(product.price, product.currency)}
                  </Typography>
                  {product.warrantyEndDate && (
                    <Typography align="left" variant="p" className={styles.itemWarranty}>
                      Warranty ending date: {product.warrantyEndDate}
                    </Typography>
                  )}
                  
                  {isSelected && (
                    <div className={styles.reasonDropdown}>
                      <label className={styles.reasonLabel}>Reason for Return</label>
                      <div className={styles.selectWrapper}>
                        <select
                          value={returnReasons[product.id] || ""}
                          onChange={(e) => handleReasonChange(product.id, e.target.value)}
                          className={styles.select}
                        >
                          {returnReasonsOptions.map((option) => (
                            <option key={option} value={option === "Please select" ? "" : option}>
                              {option}
                            </option>
                          ))}
                        </select>
                        <ArrowDown className={styles.selectArrow} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {selectedItems.length > 0 && (
          <div className={styles.estimatedReturn}>
            <Typography align="left" variant="p" className={styles.estimatedLabel}>
              Est. Return ({selectedItems.length})
            </Typography>
            <Typography align="right" variant="h3" className={styles.estimatedTotal}>
              {formatPrice(calculateEstimatedTotal(), order.products[0]?.currency || "AED")}
            </Typography>
          </div>
        )}
      </div>

      {/* Select Return Option */}
      <div className={styles.section}>
        <Typography align="left" variant="h3" className={styles.sectionTitle}>
          Select Return Option
        </Typography>
        <div className={styles.returnOptions}>
          <button
            className={`${styles.returnOption} ${returnOption === "PICKUP" ? styles.active : ""}`}
            onClick={() => setReturnOption("PICKUP")}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 3H5L7.68 14.39C7.77144 14.8504 8.02191 15.264 8.38755 15.5583C8.75318 15.8526 9.2107 16.009 9.68 16H19.4C19.8693 16.009 20.3268 15.8526 20.6925 15.5583C21.0581 15.264 21.3086 14.8504 21.4 14.39L23 6H6M10 21C10.5523 21 11 20.5523 11 20C11 19.4477 10.5523 19 10 19C9.44772 19 9 19.4477 9 20C9 20.5523 9.44772 21 10 21ZM21 21C21.5523 21 22 20.5523 22 20C22 19.4477 21.5523 19 21 19C20.4477 19 20 19.4477 20 20C20 20.5523 20.4477 21 21 21Z" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>PICKUP</span>
          </button>
          <button
            className={`${styles.returnOption} ${returnOption === "STORE" ? styles.active : ""}`}
            onClick={() => setReturnOption("STORE")}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 21H21M5 21V7L12 3L19 7V21M9 9V21M15 9V21" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>RETURN IN STORES</span>
          </button>
        </div>

        {returnOption === "PICKUP" && (
          <div className={styles.deliveryMethods}>
            <label className={styles.deliveryMethod}>
              <input
                type="radio"
                name="deliveryMethod"
                value="STANDARD"
                checked={deliveryMethod === "STANDARD"}
                onChange={(e) => setDeliveryMethod(e.target.value)}
                className={styles.radio}
              />
              <div className={styles.deliveryMethodContent}>
                <Typography align="left" variant="p" className={styles.methodTitle}>
                  Standard Return Pickup
                </Typography>
                <Typography align="left" variant="p" className={styles.methodDescription}>
                  Estimated Return Pickup: 4-6 working days
                </Typography>
                <Typography align="left" variant="p" className={styles.methodDate}>
                  Return Pickup by 9am-5pm, Friday, 04/07/2025 - Sunday, 06/07/2025
                </Typography>
                <Typography align="left" variant="p" className={styles.methodPrice}>
                  Free
                </Typography>
              </div>
            </label>

            <label className={styles.deliveryMethod}>
              <input
                type="radio"
                name="deliveryMethod"
                value="EXPRESS"
                checked={deliveryMethod === "EXPRESS"}
                onChange={(e) => setDeliveryMethod(e.target.value)}
                className={styles.radio}
              />
              <div className={styles.deliveryMethodContent}>
                <Typography align="left" variant="p" className={styles.methodTitle}>
                  Express Return Pickup
                </Typography>
                <Typography align="left" variant="p" className={styles.methodDescription}>
                  Return Pickup within 1 business days
                </Typography>
                <Typography align="left" variant="p" className={styles.methodDate}>
                  Order received by 2pm-6pm, Thursday, 03/07/2025
                </Typography>
                <Typography align="left" variant="p" className={styles.methodPrice}>
                  AED 50
                </Typography>
              </div>
            </label>
          </div>
        )}

        {returnOption === "STORE" && (
          <div className={styles.storeReturnSection}>
             <div className={styles.storeSelector}>
              <Typography align="left" variant="h4" className={styles.storeSelectorTitle}>
                Select stores near you
              </Typography>
              <div className={styles.selectWrapper}>
                <select
                  value={selectedStore?.id || ""}
                  onChange={(e) => {
                    const store = stores.find(s => s.id === e.target.value);
                    setSelectedStore(store);
                    setSelectedDate(null);
                    setSelectedTime(null);
                  }}
                  className={styles.storeSelect}
                >
                  {stores.map((store) => (
                    <option key={store.id} value={store.id}>
                      {store.name}, {store.location} {store.distance}
                    </option>
                  ))}
                </select>
                <ArrowDown className={styles.selectArrow} />
              </div>
            </div>

             {selectedStore && (
              <div className={styles.storeInfo}>
                <Typography align="left" variant="h4" className={styles.storeInfoTitle}>
                  Boutique Address
                </Typography>
                <Typography align="left" variant="p" className={styles.storeAddress}>
                  {selectedStore.address}
                </Typography>
                <Typography align="left" variant="p" className={styles.storeAddress}>
                  {selectedStore.addressLine1}
                </Typography>
                <Typography align="left" variant="p" className={styles.storeAddress}>
                  {selectedStore.addressLine2}
                </Typography>
                
                <Typography align="left" variant="h4" className={styles.storeInfoTitle}>
                  Boutique Timing
                </Typography>
                <Typography align="left" variant="p" className={styles.storeTiming}>
                  {selectedStore.timing.weekdays}
                </Typography>
                <Typography align="left" variant="p" className={styles.storeTiming}>
                  {selectedStore.timing.sunday}
                </Typography>
              </div>
            )}

            {/* Date and Time Selector */}
            <div className={styles.dateTimeSelector}>
              <Typography align="left" variant="h4" className={styles.dateTimeTitle}>
                SELECT A DATE & TIME
              </Typography>

              {/* Month Navigation */}
              <div className={styles.monthNavigation}>
                <button
                  className={styles.monthNavButton}
                  onClick={() => {
                    if (currentMonth === 0) {
                      setCurrentMonth(11);
                      setCurrentYear(currentYear - 1);
                    } else {
                      setCurrentMonth(currentMonth - 1);
                    }
                  }}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M15 18L9 12L15 6" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
                <Typography align="center" variant="p" className={styles.monthYear}>
                  {new Date(currentYear, currentMonth).toLocaleString('default', { month: 'long' }).toUpperCase()} - {currentYear}
                </Typography>
                <button
                  className={styles.monthNavButton}
                  onClick={() => {
                    if (currentMonth === 11) {
                      setCurrentMonth(0);
                      setCurrentYear(currentYear + 1);
                    } else {
                      setCurrentMonth(currentMonth + 1);
                    }
                  }}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 18L15 12L9 6" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>

              {/* Date Grid */}
              <div className={styles.dateGrid}>
                {(() => {
                  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
                  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
                  const dates = [];
                  
                   for (let i = 0; i < firstDayOfMonth; i++) {
                    dates.push(null);
                  }
                  
                   for (let day = 1; day <= daysInMonth; day++) {
                    const date = new Date(currentYear, currentMonth, day);
                    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
                    dates.push({ day: day, dayName: dayName, fullDate: date });
                  }
                  
                  return dates.map((dateInfo, index) => {
                    if (!dateInfo) {
                      return <div key={`empty-${index}`} className={styles.dateCellEmpty}></div>;
                    }
                    
                    const isSelected = selectedDate && 
                      selectedDate.day === dateInfo.day && 
                      selectedDate.month === currentMonth && 
                      selectedDate.year === currentYear;
                    
                    return (
                      <div
                        key={dateInfo.day}
                        className={`${styles.dateCell} ${isSelected ? styles.dateCellSelected : ""}`}
                        onClick={() => {
                          setSelectedDate({
                            day: dateInfo.day,
                            month: currentMonth,
                            year: currentYear,
                            fullDate: dateInfo.fullDate
                          });
                          setSelectedTime(null);  
                        }}
                      >
                        <div className={styles.dayName}>{dateInfo.dayName}</div>
                        <div className={styles.dayNumber}>{dateInfo.day}</div>
                      </div>
                    );
                  });
                })()}
              </div>

              {/* Time Slots */}
              {selectedDate && (
                <div className={styles.timeSlots}>
                  <Typography align="left" variant="p" className={styles.timeSlotsLabel}>
                    Select a time slot
                  </Typography>
                  <div className={styles.timeSlotsGrid}>
                    {timeSlots.map((time) => (
                      <button
                        key={time}
                        className={`${styles.timeSlot} ${selectedTime === time ? styles.timeSlotSelected : ""}`}
                        onClick={() => setSelectedTime(time)}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Shipping Address */}
      <div className={styles.section}>
        <div className={styles.shippingAddressHeader}>
          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={sameAsShipping}
              onChange={(e) => setSameAsShipping(e.target.checked)}
              className={styles.checkbox}
            />
            <Typography align="left" variant="p" className={styles.checkboxText}>
              Same as shipping address
            </Typography>
          </label>
          <button className={styles.addAddressLink} onClick={handleAddNewAddress}>
            Add New Address
          </button>
        </div>

        {!sameAsShipping && (
          <div className={styles.addressForm}>
            <div className={styles.formRow}>
              <div className={styles.formField}>
                <InputField
                  type="text"
                  showLabel={true}
                  name="firstName"
                  value={firstName}
                  onChange={handleAddressFormChange}
                  label="First Name"
                  required
                />
              </div>
              <div className={styles.formField}>
                <InputField
                  type="text"
                  showLabel={true}
                  name="lastName"
                  value={lastName}
                  onChange={handleAddressFormChange}
                  label="Last Name"
                  required
                />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formField}>
                <InputField
                  type="text"
                  showLabel={true}
                  name="phone"
                  value={phone}
                  onChange={handleAddressFormChange}
                  label="Phone"
                />
              </div>
              <div className={styles.formField}>
                <InputField
                  type="email"
                  showLabel={true}
                  name="email"
                  value={email}
                  onChange={handleAddressFormChange}
                  label="Email"
                  required
                />
                <Typography align="left" variant="p" className={styles.emailNote}>
                  This account is already registered, please Sign In
                </Typography>
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formField}>
                <InputField
                  showLabel={true}
                  name="country"
                  value={country}
                  onChange={handleAddressFormChange}
                  label="Country"
                  options={["United Arab Emirates", "Saudi Arabia", "Kuwait", "Qatar", "Bahrain", "Oman"]}
                />
              </div>
              <div className={styles.formField}>
                <InputField
                  showLabel={true}
                  name="city"
                  value={city}
                  onChange={handleAddressFormChange}
                  label="City"
                  options={["Dubai", "Abu Dhabi", "Sharjah", "Ajman"]}
                />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formField}>
                <InputField
                  type="text"
                  showLabel={true}
                  name="town"
                  value={town}
                  onChange={handleAddressFormChange}
                  label="Town"
                />
              </div>
              <div className={styles.formField}>
                <InputField
                  type="text"
                  showLabel={true}
                  name="zipCode"
                  value={zipCode}
                  onChange={handleAddressFormChange}
                  label="Zip Code"
                />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formField}>
                <InputField
                  type="text"
                  showLabel={true}
                  name="address1"
                  value={address1}
                  onChange={handleAddressFormChange}
                  label="Address 1"
                  required
                />
              </div>
              <div className={styles.formField}>
                <InputField
                  type="text"
                  showLabel={true}
                  name="address2"
                  value={address2}
                  onChange={handleAddressFormChange}
                  label="Address 2"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Submit Button */}
      <div className={styles.submitContainer}>
        <Button
          clickHandler={handleSubmitReturn}
          className={styles.submitButton}
          title="SUBMIT RETURN REQUEST"
          isLink={false}
          type="solid"
          color="metallic"
          disabled={selectedItems.length === 0}
        />
      </div>
    </div>
  );
};

export default OrderReturn;

