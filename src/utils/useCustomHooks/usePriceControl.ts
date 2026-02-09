import { useMemo } from "react";
import { useDictionary } from "@contexts/dataDictionaryContext";

const usePriceControl = (brandNameRaw) => {
  const dictionary = useDictionary();

  console.log("Dictionary: ", dictionary?.['userInterest']);

  const matchedPriceControl = useMemo(() => {
    if (!brandNameRaw || !Array.isArray(dictionary?.['priceControl'])) return null;

    const normalizedBrandName = brandNameRaw.trim().toLowerCase();

    return dictionary['priceControl'].find(item =>
      item.brandName?.trim().toLowerCase() === normalizedBrandName
    );
  }, [brandNameRaw, dictionary?.['priceControl']]);

  return {
    matchedBrandName: matchedPriceControl?.brandName || null,
    hidePrice: matchedPriceControl?.hidePrice || false,
    priceCeiling: matchedPriceControl?.priceCeiling || null,
    priceLogic: matchedPriceControl?.priceLogic?.toLowerCase()?.trim() || "",
  };
};

export default usePriceControl;
