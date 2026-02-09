import React, { useEffect, useState, useCallback, useMemo } from "react";
import styles from "./brandCategoryContent.module.scss";
import { getCustomPreferenceValue } from "@utils/sfcc-connector/dataService";
import { Tick } from "@assets/images/svg";
import { Button } from "@components/module";
import { useBookAppointmentContext } from "@contexts/bookAppointmentContext";
import BookAnAppointmentBrandSearch from "@components/rendering/bookAnAppointmentBrandSearch";

// temp
const brands = {
  A: ["Akrivia", "Aramedes", "Artya", "Audemars Piguet"],
  B: ["Bell & Ross", "Bernard Favre", "Bovet", "Breitling", "Bvlgari"],
  C: ["Cabestan", "Chopard", "Christian Van der Klaauw", "Christophe Claret", "Claude Meylan"],
  D: ["Debethune", "Dior"],
  E: ["Emmanuel Bouchet"],
  F: ["F.p. Journe", "Ferdinand Berthoud", "Frederique Constant"],
};

const BrandCategoryContent = ({ categoryType, title, suggestionsKey }) => {
  const [showAlphabetical, setShowAlphabetical] = useState(false);
  const [categorySuggestions, setCategorySuggestions] = useState(null);
  const [allBrands, setAllBrands] = useState(null);
  const { 
      selectedJewellery, 
      setSelectedJewellery, 
      selectedWatches, 
      setSelectedWatches, 
      handleStepChange, 
      updateStep,
      isPreviousStepEdited,
      setIsPreviousStepEdited,
      stepsContent,
      handleCheckboxChange
  } = useBookAppointmentContext();
  
  useEffect(() => {
      async function fetchSuggestionsFromPreference() {
        const categoryType = suggestionsKey.includes('watch') ? 'topSuggestionsWatches' : 'topSuggestionsJewellery';
        const response = await getCustomPreferenceValue({ method: 'GET', preferenceId: categoryType, preferenceGroup: 'BookAnAppointment'});
        const suggestionsTransformedToArray = response.response.map((item) => ({ id: item.toLowerCase().replace(/\s+/g, ''), name: item }));

        setCategorySuggestions(suggestionsTransformedToArray);
      }

      fetchSuggestionsFromPreference();
  }, [suggestionsKey]);

  // Don't delete yet. Might use this on a later date
  // const handleCheckboxChange = useCallback(
  //   (itemName) => {
  //     if (categoryType === "jewellery") {
  //       const isSelected = selectedJewellery.includes(itemName);
  //       const updatedJewellery = isSelected
  //         ? selectedJewellery.filter((item) => item !== itemName)
  //         : [...selectedJewellery, itemName];

  //       if (updatedJewellery.length !== selectedJewellery.length) {
  //         setSelectedJewellery(updatedJewellery);
  //         localStorage.setItem("selectedJewellery", JSON.stringify(updatedJewellery));
  //       }
  //     } else {
  //       // categoryType === "watches"
  //       const isSelected = selectedWatches.includes(itemName);
  //       const updatedWatches = isSelected
  //         ? selectedWatches.filter((item) => item !== itemName)
  //         : [...selectedWatches, itemName];

  //       if (updatedWatches.length !== selectedWatches.length) {
  //         setSelectedWatches(updatedWatches);
  //         localStorage.setItem("selectedWatches", JSON.stringify(updatedWatches));
  //       }
  //     }
  //   },
  //   [selectedWatches, selectedJewellery, setSelectedWatches, setSelectedJewellery, categoryType]
  // );

  const memoizedSuggestions = useMemo(() => categorySuggestions, [categorySuggestions]);

  if (!categorySuggestions) {
    return null;
  }

  return (
    <>
      <div className={styles.suggestionContainer}>
        <div className={styles.suggestionTitle}>{title}</div>
        <div className={styles.suggestionItems}>
          {memoizedSuggestions?.map((item) => (
            <div className={styles.brandItem} key={item?.name}>
              <label htmlFor={`checkbox-${item?.name}`} className={styles.checkboxLabel}>
                {categoryType === "jewellery" ? (
                  <input
                    className={styles.inputCheckbox}
                    type="checkbox"
                    id={`checkbox-${item?.name}`}
                    checked={selectedJewellery.includes(item?.name)}
                    onChange={() => handleCheckboxChange(item?.name, categoryType)}
                    // disabled={selectedWatches?.length > 0}
                  />
                ) : (
                  <input
                    className={styles.inputCheckbox}
                    type="checkbox"
                    id={`checkbox-${item?.name}`}
                    checked={selectedWatches.includes(item?.name)}
                    onChange={() => handleCheckboxChange(item?.name, categoryType)}
                    // disabled={selectedJewellery?.length > 0}
                  />
                )}
                <div className={styles.checkbox}>
                  <Tick className={styles.tick} />
                </div>
                <span className={styles.brandName}>{item?.name}</span>
              </label>
            </div>
          ))}
        </div>
      </div>
      
      <BookAnAppointmentBrandSearch cta={null} categoryType={categoryType} />
      
      <div className={styles.stepButtonsContainer}>
        <div className={styles.selectBrandBtn}>
          <Button
            clickHandler={() => {
              handleStepChange(3);
              updateStep(2, true);
              setIsPreviousStepEdited(false);
            }}
            isLink={false}
            title={isPreviousStepEdited ? stepsContent.other.returnButtonText : stepsContent.second.buttonText }
            type={selectedWatches?.length > 0 ? "solid" : "disabled"}
            color={selectedWatches?.length > 0 ? "metallic" : "grey_light"}
          />
        </div>

        {/* TODO: UNCOMMENT THIS TO ENABLE SKIPT TO NEXT STEP BTN */}
        {/* <div className={`${styles.skipBrandBtn} ${selectedWatches?.length > 0 ? styles.disabled : ""}`}>
          <Button
            clickHandler={() => {
              handleStepChange(3);
              updateStep(2, true);
              setIsPreviousStepEdited(false);
            }}
            isLink={false}
            title={"Skip To Next Step"}
            type={"plain"}
            color={"black_dark"}
          />
        </div> */}
      </div>
    </>
  );
};

export default React.memo(BrandCategoryContent);
