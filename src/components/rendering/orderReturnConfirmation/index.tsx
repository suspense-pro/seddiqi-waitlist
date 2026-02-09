import React, { useEffect, useState } from "react";
import styles from "./orderReturnConfirmation.module.scss";
import { Typography, Button } from "@components/module";
import router from "next/router";
import { ArrowRight } from "@assets/images/svg";
import { formatCurrency } from "@utils/helpers/formatCurrency";

const OrderReturnConfirmation = ({ order, returnData: initialReturnData }) => {
  const [returnData, setReturnData] = useState(initialReturnData);

  useEffect(() => {
     if (!returnData && typeof window !== 'undefined') {
      const storedReturnData = sessionStorage.getItem('returnData');
      if (storedReturnData) {
        try {
          setReturnData(JSON.parse(storedReturnData));
           sessionStorage.removeItem('returnData');
        } catch (e) {
          console.error('Error parsing return data:', e);
        }
      }
    }
  }, []);

  if (!order) {
    return null;
  }

  const handleBackToOrders = () => {
    router.push("/account");
  };

  const formatPrice = (price, currency) => {
    return formatCurrency(price, currency).replace(/,/g, "'");
  };

   const selectedProducts = order.products.filter(product => 
    returnData?.selectedItems?.includes(product.id)
  );

  const productTotal = selectedProducts.reduce((sum, product) => sum + product.price, 0);
  const specialistEvaluation = 100;  
  const totalRefund = productTotal + specialistEvaluation;

  return (
    <div className={styles.confirmationContainer}>
      <button className={styles.backButton} onClick={handleBackToOrders}>
        <ArrowRight className={styles.backIcon} />
        <span>Back To Orders</span>
      </button>

      <div className={styles.content}>
        <Typography align="center" variant="h1" className={styles.mainTitle}>
          COMPLETE YOUR RETURN TO GET YOUR REFUND
        </Typography>
        
        <Typography align="center" variant="p" className={styles.subtitle}>
          Information about the return process.
        </Typography>

        <div className={styles.infoText}>
          <Typography align="left" variant="p" className={styles.description}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor 
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud 
            exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure 
            dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. 
            Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt 
            mollit anim id est laborum.
          </Typography>
        </div>

        <div className={styles.refundSummary}>
          <Typography align="left" variant="h3" className={styles.summaryTitle}>
            Refund summary
          </Typography>
          
          <div className={styles.summaryItems}>
            {selectedProducts.map((product, index) => (
              <div key={product.id || index} className={styles.summaryItem}>
                <Typography align="left" variant="p" className={styles.itemName}>
                  {product.brand} | {product.model}
                </Typography>
                <Typography align="right" variant="p" className={styles.itemPrice}>
                  {formatPrice(product.price, product.currency)}
                </Typography>
              </div>
            ))}
            
            <div className={styles.summaryItem}>
              <Typography align="left" variant="p" className={styles.itemName}>
                Specialist evaluation
              </Typography>
              <Typography align="right" variant="p" className={styles.itemPrice}>
                {formatPrice(specialistEvaluation, order.products[0]?.currency || "AED")}
              </Typography>
            </div>
          </div>

          <div className={styles.summaryTotal}>
            <Typography align="left" variant="h3" className={styles.totalLabel}>
              Total
            </Typography>
            <Typography align="right" variant="h3" className={styles.totalAmount}>
              {formatPrice(totalRefund, order.products[0]?.currency || "AED")}
            </Typography>
          </div>
        </div>

        <div className={styles.refundMessage}>
          <Typography align="left" variant="p" className={styles.messageText}>
            Refund will be paid to your Visa ending *4321 once we have received your item.
          </Typography>
        </div>
      </div>
    </div>
  );
};

export default OrderReturnConfirmation;

