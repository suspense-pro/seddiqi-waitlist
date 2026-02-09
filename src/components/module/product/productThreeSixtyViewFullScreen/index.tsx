import styles from "./productImageFullScreen.module.scss";
import React, { useEffect, useState } from "react";
import { CloseIconV2 } from "@assets/images/svg";
import { ReactImageTurntable } from 'react-image-turntable';
import PlusCircleIcon from "@assets/images/svg/PlusCircleIcon";
import MinusCircleIcon from "@assets/images/svg/MinusCircleIcon";

type ThreeSixtyViewProps = {
  showThreeSixtyView: boolean;
  setShowThreeSixtyView: (show: boolean) => void;
  images: string[];
};

const ProductThreeSixtyViewFullScreen = ({ 
  showThreeSixtyView, 
  setShowThreeSixtyView, 
  images 
}: ThreeSixtyViewProps) => {
  const [scale, setScale] = useState(1);
  const MIN_SCALE = 1;
  const MAX_SCALE = 3;
  const SCALE_FACTOR = 0.1;
  const [progress, setProgress] = useState(0);

  const handleWheel = (event: WheelEvent) => {
    event.preventDefault();
    const newScale = event.deltaY < 0 
      ? Math.min(scale + SCALE_FACTOR, MAX_SCALE)
      : Math.max(scale - SCALE_FACTOR, MIN_SCALE);
    setScale(newScale);
  };

  const handleZoomIn = () => {
    setScale(prevScale => Math.min(prevScale + SCALE_FACTOR, MAX_SCALE));
  };

  const handleZoomOut = () => {
    setScale(prevScale => Math.max(prevScale - SCALE_FACTOR, MIN_SCALE));
  };

  useEffect(() => {
    const htmlElement = document.documentElement;
    if (showThreeSixtyView) {
      htmlElement.style.overflow = 'hidden';
      document.addEventListener('wheel', handleWheel, { passive: false });
    } else {
      htmlElement.style.overflow = 'auto';
    }

    return () => {
      htmlElement.style.overflow = 'auto';
      document.removeEventListener('wheel', handleWheel);
    };
  }, [showThreeSixtyView, scale]);

  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        const isAttributes = mutation.type === 'attributes';
        const isAriaValuetext = mutation.attributeName === 'aria-valuetext';

        if (isAttributes && isAriaValuetext) {
          const newValue = (mutation.target as HTMLElement).getAttribute('aria-valuetext');
          const [current, total] = newValue?.split(' of ').map(Number) || [0, 0];
          const percentage = total ? (current / total) * 100 : 0;
          setProgress(percentage);
        }
      })
    });

    const element = document.querySelector('#turntableContainer div');
    if (element) {
      observer.observe(element, {
        attributes: true,
        attributeFilter: ['aria-valuetext']
      });
    }

    return () => {
      observer.disconnect();
    }
  }, []);

  return (
    <div className={styles.container}>
      <div onClick={() => setShowThreeSixtyView(false)} className={styles.closeIcon}>
        <CloseIconV2 />
      </div>
      <div className={styles.threeSixtyContainer}>
        <div 
          id="turntableContainer" 
          className={styles.turntableWrapper}
          style={{ transform: `scale(${scale})` }}
        >
          <ReactImageTurntable images={images} autoRotate={{disabled: true}} />
        </div>
        <div className={styles.text}>360° View</div>
        <div className={styles.mobileControls}>
          <div className={styles.zoomControls}>
            <div 
              onClick={handleZoomIn}
              className={`${styles.zoomIcon} ${scale >= MAX_SCALE ? styles.disabled : ''}`}
            >
              <PlusCircleIcon color="#b2b2b2ff" />
            </div>
            <div 
              onClick={handleZoomOut}
              className={`${styles.zoomIcon} ${scale <= MIN_SCALE ? styles.disabled : ''}`}
            >
              <MinusCircleIcon color="#b2b2b2ff" />
            </div>
          </div>
          <div className={styles.progressBarContainer}>
            <div 
              className={styles.progressBar} 
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductThreeSixtyViewFullScreen;
