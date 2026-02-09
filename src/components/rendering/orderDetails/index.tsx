import React from "react";
import styles from "./orderDetails.module.scss";
import { Typography, Button } from "@components/module";
import Image from "next/image";
import router from "next/router";
import { ArrowRight } from "@assets/images/svg";
import { formatCurrency } from "@utils/helpers/formatCurrency";

const OrderDetails = ({ order }) => {
  if (!order) {
    return null;
  }

  const handleBackToOrders = () => {
    router.push("/account");
  };

  const handleReturnRefund = () => {
    router.push(`/account/orders/${order.id}/return`);
  };

  const handleContinueShopping = () => {
    router.push("/products");
  };

  const handleRequestRepair = () => {
    // TODO: Handle request repair services
    console.log("Request Repair Services:", order.id);
  };

  const handleDownloadInvoice = () => {
    // TODO: Handle download invoice
    console.log("Download invoice:", order.id);
  };

  const formatPrice = (price, currency) => {
    return formatCurrency(price, currency).replace(/,/g, "'");
  };

  const calculateTotal = () => {
    return order.products.reduce((sum, product) => sum + product.price, 0);
  };

  const total = calculateTotal();

  return (
    <div className={styles.orderDetailsContainer}>
      <button className={styles.backButton} onClick={handleBackToOrders}>
        <ArrowRight className={styles.backIcon} />
        <span>Back To Orders</span>
      </button>

      <div className={styles.orderDetailsBox}>
        <div className={styles.orderHeader}>
          <div className={styles.orderInfoHeader}>
            <Typography align="left" variant="h3" className={styles.orderId}>
              ORDER #{order.id}
            </Typography>
            <Typography align="left" variant="p" className={styles.orderDate}>
              Order placed: {order.orderPlaced}
            </Typography>
          </div>
          <button className={styles.downloadButton} onClick={handleDownloadInvoice}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 15V3M12 15L8 11M12 15L16 11M3 17V19C3 20.1046 3.89543 21 5 21H19C20.1046 21 21 20.1046 21 19V17" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>

        <div className={styles.purchasedItems}>
          <Typography align="left" variant="h4" className={styles.sectionTitle}>
            Purchased Items
          </Typography>
          
          {order.products.map((product, index) => (
            <div key={product.id || index} className={styles.productItem}>
              <div className={styles.productImageContainer}>
                <Image
                  src={product.image}
                  alt={product.brand}
                  width={150}
                  height={200}
                  className={styles.productImage}
                />
              </div>
              <div className={styles.productDetails}>
                <Typography align="left" variant="p" className={styles.productBrand}>
                  {product.brand}
                </Typography>
                <Typography align="left" variant="h4" className={styles.productName}>
                  {product.model}
                </Typography>
                <Typography align="left" variant="p" className={styles.productModel}>
                  Model/SKU: {product.reference}
                </Typography>
                <Typography align="left" variant="p" className={styles.productWarranty}>
                  Warranty ending date: {product.warrantyEndDate}
                </Typography>
                <Typography align="left" variant="h4" className={styles.productPrice}>
                  {formatPrice(product.price, product.currency)}
                </Typography>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.orderSummary}>
          <Typography align="left" variant="h4" className={styles.summaryLabel}>
            Total
          </Typography>
          <Typography align="right" variant="h3" className={styles.summaryTotal}>
            {formatPrice(total, order.products[0]?.currency || "AED")}
          </Typography>
        </div>

        <div className={styles.paymentMethod}>
          <Typography align="left" variant="h4" className={styles.sectionTitle}>
            Payment Method
          </Typography>
          <div className={styles.paymentDetails}>
            <Typography align="left" variant="p" className={styles.paymentType}>
              Credit Card
            </Typography>
            <div className={styles.cardInfo}>
              <div className={styles.cardLogo}>
                <svg width="40" height="24" viewBox="0 0 40 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="40" height="24" rx="4" fill="#EB001B"/>
                  <rect x="16" width="24" height="24" rx="4" fill="#F79E1B"/>
                </svg>
              </div>
              <Typography align="left" variant="p" className={styles.cardNumber}>
                5521 **** **** 1234
              </Typography>
              <Typography align="left" variant="p" className={styles.cardExpiry}>
                12/2026
              </Typography>
            </div>
          </div>
        </div>

        <div className={styles.billingAddress}>
          <Typography align="left" variant="h4" className={styles.sectionTitle}>
            Billing Address
          </Typography>
          <div className={styles.addressDetails}>
            <Typography align="left" variant="p" className={styles.addressName}>
              Mat Harris
            </Typography>
            <Typography align="left" variant="p" className={styles.addressLine}>
              Concorde Tower, Cluster H, JLT
            </Typography>
            <Typography align="left" variant="p" className={styles.addressLine}>
              Jumeirah Lakes Towers
            </Typography>
            <Typography align="left" variant="p" className={styles.addressLine}>
              Dubai, 00004
            </Typography>
            <Typography align="left" variant="p" className={styles.addressLine}>
              United Arab Emirates
            </Typography>
          </div>
        </div>

        <div className={styles.purchaseType}>
          <Typography align="left" variant="p" className={styles.purchaseTypeText}>
            ONLINE PURCHASE
          </Typography>
        </div>
      </div>

      <div className={styles.actionButtons}>
        <Button
          clickHandler={handleReturnRefund}
          className={styles.returnRefundButton}
          title="RETURN & REFUND"
          isLink={false}
          type="solid"
          color="metallic"
        />
        <Button
          clickHandler={handleContinueShopping}
          className={styles.continueShoppingButton}
          title="CONTINUE SHOPPING"
          isLink={false}
          type="transparent"
          color="black_dark"
        />
      </div>

      <button className={styles.repairLink} onClick={handleRequestRepair}>
        REQUEST REPAIR SERVICES
      </button>
    </div>
  );
};

export default OrderDetails;

