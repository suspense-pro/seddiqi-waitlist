interface UseGetDisplayPriceParams {
    brandName: string;
    geoCountry: string | undefined;
    price: number | undefined;
    currency: string | undefined;
    hidePrice?: boolean;
    priceCeiling?: number;
    priceLogic?: string;
  }
  
  export function useGetDisplayPrice({
    brandName,
    geoCountry,
    price,
    currency,
    hidePrice,
    priceCeiling,
    priceLogic,
  }: UseGetDisplayPriceParams): string | null {
    const country = geoCountry?.toLowerCase();
    const isAE = country === "ae";
    const isRolexCertified = brandName === "rolex certified pre-owned";
    const isRolex = brandName === "rolex";
  
    const hasValidPrice = typeof price === "number" && !isNaN(price);
    const hasValidCurrency = typeof currency === "string" && currency.trim() !== "";
  
    if (!hasValidPrice || !hasValidCurrency) {
      return null;
    }
  
    const formattedPrice = `${currency} ${Number(price).toLocaleString()}`;
  
    if (isRolexCertified && price >= 300000) {
      return "priceOnDemandRcpo";
    } else if (isRolexCertified && price < 300000) {
      return formattedPrice;
    }
  
    if (isAE && isRolex) {
      return formattedPrice;
    } else if (!isAE && isRolex) {
      return null;
    }
  
    if (!isRolex && !isRolexCertified) {
      if (!hidePrice) {
        switch (priceLogic) {
          case "list all prices":
            return formattedPrice;
  
          case "list prices up till x price range":
            if (price <= priceCeiling!) {
              return formattedPrice;
            } else {
              return "priceOnDemand";
            }
  
          case "list all price - non ecom":
            return formattedPrice;
  
          default:
            return null;
        }
      }
    }
  
    return null;
  }
  