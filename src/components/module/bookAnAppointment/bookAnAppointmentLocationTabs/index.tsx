import React, { useEffect, useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import styles from './bookAnAppointmentLocationTabs.module.scss';

const BookAnAppointmentLocationTabs = ({ activeTab, handleTabChange, tabs }) => {

  const tabContainerStyle = { width: "100%" };
  const scrollTargetRef = useRef(null);
     useEffect(() => {
        if (scrollTargetRef.current) {
          const offsetPixels = 45;
          const elementRect = scrollTargetRef.current.getBoundingClientRect();
          const targetScrollY = window.pageYOffset + elementRect.top - offsetPixels;
    
          window.scrollTo({
            top: targetScrollY > 0 ? targetScrollY : 0,
            behavior: "auto",
          });
        }
    }, []); 

  return (
    <div style={tabContainerStyle} ref={scrollTargetRef}>
      <Swiper slidesPerView={"auto"} className={styles.tabsSwiper}>
        {tabs.map((tab) => (
          <SwiperSlide style={{flex: 1}} className={styles.tabsSwiperSlide} key={tab.value}>
            <button 
              onClick={() => handleTabChange(tab.value)} 
              className={`${styles.tabButton} ${activeTab.toLowerCase() === tab.value.toLowerCase() ? styles.active : ''}`}>
              {tab.label}
            </button>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default BookAnAppointmentLocationTabs;