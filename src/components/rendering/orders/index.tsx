import React, { useState, useEffect } from "react";
import styles from "./orders.module.scss";
import { Typography, Button } from "@components/module";
import Image from "next/image";
import router from "next/router";
import { formatCurrency } from "@utils/helpers/formatCurrency";

 const mockOrderItems = [
  {
    id: "WY09485",
    orderPlaced: "18 June 2025",
    status: "PENDING",
    type: "active",
    products: [
      {
        id: "1",
        image: "/images/png/product_watch_01.png",
        brand: "HUBLOT",
        model: "Big Bang Unico Ice Bang",
        reference: "5160/500R",
        price: 20500,
        currency: "AED",
        warrantyEndDate: "November 07, 2028"
      }
    ],
    deliveryDate: "Friday, 04/07/2025 - Sunday, 06/07/2025",
    deliveryTime: "9am-5pm"
  },
  {
    id: "JC34512",
    orderPlaced: "16 June 2025",
    status: "DELIVERED",
    type: "previous",
    deliveredDate: "20 June 2025",
    returnPolicy: "Free return within 14 days",
    products: [
      {
        id: "2",
        image: "/images/png/product_watch_02.png",
        brand: "MESSIKA",
        model: "Formula 1 Chronograph",
        reference: "73267458",
        price: 40000,
        currency: "AED",
        warrantyEndDate: "26 August, 2026"
      },
      {
        id: "3",
        image: "/images/png/product_watch_03.png",
        brand: "CHOPARD",
        model: "Happy hearts bracelets",
        reference: "73543-Y78",
        price: 95960,
        currency: "AED",
        warrantyEndDate: "07 November, 2028"
      }
    ]
  },
  {
    id: "JN82946",
    orderPlaced: "08 May 2025",
    status: "RETURNED",
    type: "returned",
    returnedDate: "26 May, 2025",
    returnStatus: "Product is under Quality Check",
    refundStatus: "Refund in progress",
    products: [
      {
        id: "4",
        image: "/images/png/product_watch_04.png",
        brand: "BVLGARI",
        model: "Serpenti Viper Ring",
        reference: "5160/500R",
        price: 20500,
        currency: "AED",
        warrantyEndDate: "26 August, 2026"
      }
    ]
  },
  {
    id: "WY09485",
    orderPlaced: "12 March 2025",
    status: "DELIVERED",
    type: "previous",
    returnExpiredDate: "26 March, 2025",
    products: [
      {
        id: "5",
        image: "/images/png/product_watch_01.png",
        brand: "ULYSSE NARDIN",
        model: "Blast Tourbillon",
        reference: "5160/500R",
        price: 20500,
        currency: "AED",
        warrantyEndDate: "07 November, 2028"
      }
    ]
  },
  {
    id: "WY09445",
    orderPlaced: "08 January 2025",
    status: "RETURN COMPLETED",
    type: "returned",
    returnedDate: "10 February, 2025",
    refundStatus: "Refund issued",
    products: [
      {
        id: "6",
        image: "/images/png/product_watch_04.png",
        brand: "BVLGARI",
        model: "Serpenti Viper Ring",
        reference: "5160/500R",
        price: 20500,
        currency: "AED",
        warrantyEndDate: "07 November, 2028"
      }
    ]
  }
];

const Orders = ({user, token, onDataChange}) => {
  const userInfo = user;
  const tokenInfo = token;
  const [orderItems] = useState(mockOrderItems);
  const [activeTab, setActiveTab] = useState("ALL ORDERS");

  // Notify parent component when data changes
  useEffect(() => {
    if (onDataChange) {
      onDataChange(orderItems.length > 0);
    }
  }, [orderItems.length, onDataChange]);

  const handleDiscoverProducts = () => {
    router.push("/products");
  };

  const handleViewOrderDetails = (orderId) => {
    router.push(`/account/orders/${orderId}`);
  };

  const handleCancelOrder = (orderId) => {
    // TODO: Handle cancel order
    console.log("Cancel order:", orderId);
  };

  const handleStartReturn = (orderId) => {
    router.push(`/account/orders/${orderId}/return`);
  };

  const handleLoadMore = () => {
    // TODO: Load more orders
    console.log("Load more orders");
  };

  const getFilteredOrders = () => {
    switch (activeTab) {
      case "ACTIVE ORDER":
        return orderItems.filter(order => order.type === "active");
      case "RETURNED ORDERS":
        return orderItems.filter(order => order.type === "returned");
      default:
        return orderItems;
    }
  };

  const getActiveOrders = () => {
    return orderItems.filter(order => order.type === "active");
  };

  const getPreviousOrders = () => {
    return orderItems.filter(order => order.type === "previous" || (order.type === "returned" && order.status !== "RETURNED"));
  };

  const filteredOrders = getFilteredOrders();
  const activeOrders = getActiveOrders();
  const previousOrders = getPreviousOrders();

  const formatPriceValue = (price, currency) => {
    return formatCurrency(price, currency).replace(/,/g, "'");
  };

  const renderOrderCard = (order) => {
    return (
      <div key={order.id} className={styles.orderCard}>
        <div className={styles.orderHeader}>
          <div className={styles.orderInfo}>
            <Typography align="left" variant="p" className={styles.orderId}>
              ORDER #{order.id}
            </Typography>
            <Typography align="left" variant="p" className={styles.orderDate}>
              Order placed: {order.orderPlaced}
            </Typography>
          </div>
          <div className={styles.orderStatusContainer}>
            <span className={`${styles.orderStatus} ${styles[order.status.toLowerCase().replace(/\s+/g, '_')]}`}>
              {order.status}
            </span>
          </div>
        </div>

        <div className={styles.orderProducts}>
          {order.products.map((product, index) => (
            <div key={product.id} className={styles.productItem}>
              <div className={styles.productImageContainer}>
                <Image
                  src={product.image}
                  alt={product.brand}
                  width={120}
                  height={150}
                  className={styles.productImage}
                />
              </div>
              <div className={styles.productDetails}>
                <Typography align="left" variant="p" className={styles.productBrand}>
                  {product.brand}
                </Typography>
                <Typography align="left" variant="p" className={styles.productModel}>
                  {product.model}
                </Typography>
                <Typography align="left" variant="p" className={styles.productReference}>
                  Reference: {product.reference}
                </Typography>
                <Typography align="left" variant="p" className={styles.productPrice}>
                  {formatPriceValue(product.price, product.currency)}
                </Typography>
                <Typography align="left" variant="p" className={styles.productWarranty}>
                  Warranty ending date: {product.warrantyEndDate}
                </Typography>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.orderActions}>
          <Button
            clickHandler={() => handleViewOrderDetails(order.id)}
            className={styles.viewDetailsButton}
            title="View Order Details"
            isLink={false}
            type="transparent"
            color="black_dark"
          />
        </div>

        {order.deliveryDate && (
          <div className={styles.deliveryInfo}>
            <Typography align="left" variant="p" className={styles.deliveryText}>
              Delivery by {order.deliveryTime}, {order.deliveryDate}
            </Typography>
            {order.status === "PENDING" && (
              <button className={styles.cancelOrderLink} onClick={() => handleCancelOrder(order.id)}>
                Cancel Order
              </button>
            )}
          </div>
        )}

        {order.deliveredDate && order.returnPolicy && (
          <div className={styles.returnPolicy}>
            <Typography align="left" variant="p" className={styles.returnText}>
              Delivered on {order.deliveredDate}. {order.returnPolicy}
            </Typography>
            <button className={styles.startReturnLink} onClick={() => handleStartReturn(order.id)}>
              Start Return
            </button>
          </div>
        )}

        {order.returnedDate && order.returnStatus && (
          <div className={styles.returnStatus}>
            <Typography align="left" variant="p" className={styles.returnStatusText}>
              Returned on {order.returnedDate}. {order.returnStatus}
            </Typography>
            {order.refundStatus && (
              <>
                <Typography align="left" variant="p" className={styles.refundProcessText}>
                  The refund process will begin after the product quality check, within 2-3 working days.
                </Typography>
                <Typography align="right" variant="p" className={styles.refundStatus}>
                  {order.refundStatus}
                </Typography>
              </>
            )}
          </div>
        )}

        {order.returnExpiredDate && (
          <div className={styles.returnExpired}>
            <Typography align="left" variant="p" className={styles.returnExpiredText}>
              Return option expired on {order.returnExpiredDate}
            </Typography>
          </div>
        )}

        {order.returnedDate && order.status === "RETURN COMPLETED" && (
          <div className={styles.returnCompleted}>
            <Typography align="left" variant="p" className={styles.returnCompletedText}>
              Returned {order.returnedDate}
            </Typography>
            <Typography align="left" variant="p" className={styles.refundProcessText}>
              Refund will be credited in your account within 2-3 working days.
            </Typography>
            {order.refundStatus && (
              <Typography align="right" variant="p" className={styles.refundStatus}>
                {order.refundStatus}
              </Typography>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={styles.ordersContainer}>
      <Typography align="left" variant="h2" className={styles.ordersTitle}>
        MY ORDERS
      </Typography>

      {orderItems.length > 0 ? (
        <>
          <div className={styles.tabs}>
            <button
              className={`${styles.tab} ${activeTab === "ALL ORDERS" ? styles.activeTab : ""}`}
              onClick={() => setActiveTab("ALL ORDERS")}
            >
              ALL ORDERS
            </button>
            <button
              className={`${styles.tab} ${activeTab === "ACTIVE ORDER" ? styles.activeTab : ""}`}
              onClick={() => setActiveTab("ACTIVE ORDER")}
            >
              ACTIVE ORDER
            </button>
            <button
              className={`${styles.tab} ${activeTab === "RETURNED ORDERS" ? styles.activeTab : ""}`}
              onClick={() => setActiveTab("RETURNED ORDERS")}
            >
              RETURNED ORDERS
            </button>
          </div>

          {activeTab === "ALL ORDERS" && (
            <>
              {activeOrders.length > 0 && (
                <div className={styles.ordersSection}>
                  <Typography align="left" variant="h3" className={styles.sectionTitle}>
                    ACTIVE ORDERS
                  </Typography>
                  {activeOrders.map(order => renderOrderCard(order))}
                </div>
              )}

              {previousOrders.length > 0 && (
                <div className={styles.ordersSection}>
                  <Typography align="left" variant="h3" className={styles.sectionTitle}>
                    PREVIOUS ORDERS
                  </Typography>
                  {previousOrders.map(order => renderOrderCard(order))}
                  <div className={styles.loadMoreContainer}>
                    <Button
                      clickHandler={handleLoadMore}
                      className={styles.loadMoreButton}
                      title="LOAD MORE"
                      isLink={false}
                      type="solid"
                      color="black_dark"
                    />
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab !== "ALL ORDERS" && (
            <div className={styles.ordersSection}>
              {filteredOrders.length > 0 ? (
                filteredOrders.map(order => renderOrderCard(order))
              ) : (
                <div className={styles.noOrdersMessage}>
                  <Typography align="center" variant="p" className={styles.emptyText}>
                    No {activeTab.toLowerCase()} found
                  </Typography>
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        <div className={styles.ordersEmptyBox}>
          <Typography align="center" variant="p" className={styles.emptyText}>
            You don't have orders
          </Typography>

          <Button
            clickHandler={handleDiscoverProducts}
            className={styles.discoverButton}
            title="DISCOVER PRODUCTS"
            isLink={false}
            type="transparent"
            color="black_dark"
          />
        </div>
      )}
    </div>
  );
};

export default Orders;

