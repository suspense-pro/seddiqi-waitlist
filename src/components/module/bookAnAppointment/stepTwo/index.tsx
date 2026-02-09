import React, { useContext, useEffect, useRef, useState } from "react";
import styles from "./index.module.scss";
import ServiceCard from "../serviceCard";
import { Button, Image, TabbedNavigation } from "@components/module";
import { CloseIcon, Tick, Tickbox } from "@assets/images/svg";
import ExclusiveInfoCards from "../exclusiveInfoCards";
import { getCategory } from "@utils/sfcc-connector/dataService";
import WatchesContent from "../watchesContent";
import JewelleryContent from "../jewelleryContent";
import { BookAppointmentContext } from "@contexts/bookAppointmentContext";
import SelectedCard from "../selectedCard";

const StepTwo = () => {
  const { selectedCard, updateStep, handleStepChange, setSelectedCard } = useContext(BookAppointmentContext);
  const scrollTargetRef = useRef(null);
  useEffect(() => {
      if (scrollTargetRef.current && selectedCard) {
        const offsetPixels = 160;
        const elementRect = scrollTargetRef.current.getBoundingClientRect();
        const targetScrollY = window.pageYOffset + elementRect.top - offsetPixels;

        window.scrollTo({
          top: targetScrollY > 0 ? targetScrollY : 0,
          behavior: "auto",
        });
      }
    }, []); 

  let data = [
    {
      tabLabel: "Watches",
      content: <WatchesContent />,
    },
    {
      tabLabel: "Jewellery",
      content: <JewelleryContent />,
    },
  ];

  let tabs = data?.map((item, index) => {
    return {
      id: index + 1,
      title: item?.tabLabel,
      content: item?.content,
    };
  });

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        {/* <div className={`${styles.serviceCard}`}>
          <Image
            className={`${true && styles.serviceImg} ${styles.serviceImage}`}
            image={selectedCard?.media?.image}
            imageAltText={selectedCard?.media?.altText}
          />
          <div className={styles.serviceInfo}>
            <div className={styles.serviceTitle}>{selectedCard?.title}</div>
            <div className={styles.serviceDesc}>{selectedCard?.description}</div>
          </div>
          <div
            onClick={() => {
              handleStepChange(1);
              setSelectedCard(null);
              updateStep(1, false);
            }}
          >
            <CloseIcon className={styles.closeIcon} />
          </div>
        </div> */}
        <SelectedCard />
        <div ref={scrollTargetRef}>
          <TabbedNavigation className={styles.tabNavigation} tabs={tabs} />
        </div>
      </div>
    </div>
  );
};

export default StepTwo;
