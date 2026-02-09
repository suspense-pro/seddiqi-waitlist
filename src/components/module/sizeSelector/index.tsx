import React, { useEffect, useState } from "react";
import styles from "./sizeSelector.module.scss";
import Typography from "../typography";
import SideDrawer from "../sideDrawer";
import { Button } from "@components/module";
import { getProducts } from "@utils/sfcc-connector/dataService";
import SizeGuide from "@components/module/sizeGuide";
import { SizeSelectorProps } from "@utils/models/sizeSelector";
import { useSizeGuideProviderContext } from "@contexts/sizeGuideSelectorContext";

const SizeSelector: React.FC<SizeSelectorProps> = ({
  title,
  product,
  description,
  onClose,
  isOpen,
  productId,
  onSelectSize,
}) => {
  const { sizeGuideData } = useSizeGuideProviderContext();
  const sizeGuideContent = sizeGuideData?.content?.page;
  const sizeGuidedeliveryKey = sizeGuideContent?._meta?.deliveryKey;

  const [gender, setGender] = useState<"gents" | "ladies" | "unisex" | null>(
    null
  );
  const [longDescription, setLongDescription] = useState<string>("");
  const [sizeSelectorVariants, setSizeSelectorVariants] = useState<
    { size: string; storeId: string | null }[]
  >([]);
  const [productCategory, setProductCategory] = useState<string | null>(null);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [sizeGuideInfo, setSizeGuideInfo] = useState({
    primaryTitle: "",
    primaryDescription: "",
    secondaryTitle: "",
    secondaryDescription: "",
    items: [],
    category: "watches",
    gender: "gents",
  });
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  if (!productId) {
    return null;
  }

  if (!product) {
    return null;
  }

  const productGender = product?.c_gender?.toLowerCase();
  const category = product?.c_categoryName?.toLowerCase();
  const sortedVariantsById = product?.variants?.sort((a, b) =>
    a.productId.localeCompare(b.productId, undefined, { numeric: true })
  );
  const sizes = sortedVariantsById
    ?.map((item) => ({
      size: item.variationValues?.size,
      storeId: item?.c_storeId,
    }))
    .filter(({ size }) => size)
    .sort((a, b) => parseInt(a.size, 10) - parseInt(b.size, 10));

  useEffect(() => {
    setGender(productGender);
    setProductCategory(category);
    setLongDescription(product?.longDescription || "");

    setSizeSelectorVariants(sizes);

    if (sizes?.length === 1) {
      onSelectSize(sizes[0]);
      return;
    }

    if (!selectedSize) {
      setSelectedSize(null);
      return;
    }

    if (!sizes.some((item) => parseInt(item.size) === parseInt(selectedSize))) {
      const selected = parseInt(selectedSize, 10);
      const closestObj = sizes.reduce((prev, curr) =>
        Math.abs(parseInt(curr.size, 10) - selected) <
        Math.abs(parseInt(prev.size, 10) - selected)
          ? curr
          : prev
      );

      setSelectedSize(closestObj.size);
      onSelectSize(closestObj);
      return;
    }

    onSelectSize(
      sizes.find((item) => item.size === selectedSize) as {
        size: string;
        storeId: string | null;
      }
    );
  }, [productId, product]);

  const openSizeGuide = () => {
    if (!sizeGuidedeliveryKey || !sizeGuideData?.content?.page) {
      console.warn("Size guide data is missing. Skipping openSizeGuide.");
      return;
    }

    const sizeGuideDeliveryKeyParts = sizeGuidedeliveryKey.split("/");
    const sizeGuideKey = sizeGuideDeliveryKeyParts?.[1];

    let sizeGuideDataToUse;

    if (["gents-watches", "ladies-watches"].includes(sizeGuideKey)) {
      sizeGuideDataToUse = sizeGuideData;
    } else {
      console.error(
        "Size guide data is undefined for gender-category:",
        sizeGuideKey
      );
      return;
    }

    const { content } = sizeGuideDataToUse;
    const { page } = content;
    const {
      primaryTitle,
      primaryDescription,
      secondaryTitle,
      secondaryDescription,
      productSizes: items,
    } = page;

    setSizeGuideInfo({
      primaryTitle,
      primaryDescription,
      secondaryTitle,
      secondaryDescription,
      items,
      category: productCategory,
      gender: gender || "gents",
    });

    setIsSizeGuideOpen(true);
  };

  const renderSizeGuideLinks = () => {
    if (
      (productCategory === "watches" || productCategory === "jewellery") &&
      sizeGuideData?.content?.page
    ) {
      return (
        <Button
          className={styles.sizeGuideBtn}
          title={"Size Guide"}
          color="black_dark"
          type={"plain"}
          clickHandler={openSizeGuide}
        />
      );
    }
    return null;
  };

  const handleSizeClick = (data: { size: string; storeId: string | null }) => {
    setSelectedSize(data.size);
    onSelectSize(data);
    onClose();
  };

  return (
    <div className={styles.sizeSelectorWrapper}>
      <SideDrawer
        isOpen={isOpen}
        onClose={onClose}
        showFooter={false}
        showBackButton={false}
        position={"right"}
        title={title || "Size Selector"}
        onSubmit={null}
        onClearAll={null}
        className={""}
        button2Color={"black_dark"}
      >
        <div className={styles.contentWrapper}>
          <div className={styles.content}>
            <Typography variant="p" className={styles.longDescription}>
              {longDescription}
            </Typography>
          </div>
          <div className={styles.sizeTabWrapper}>
            {sizeSelectorVariants?.length > 0 &&
              sizeSelectorVariants.map((variant, index) => (
                <span
                  key={index}
                  className={styles.sizeTab}
                  onClick={() => handleSizeClick(variant)}
                >
                  {variant.size}
                </span>
              ))}
          </div>

          <div className={styles.sizeInfoWrapper}>
            {/* Uncomment below if you want to add "Find My Size" later */}
            {/* <span className={styles.findMySizeBtnWrapper}>
              <Button
                isLink={true}
                link={"/"}
                className={styles.findMySizeBtn}
                title={"Find My Size"}
                color="black_dark"
                type={"plain"}
              />
            </span> */}
            <span className={styles.sizeGuideBtnWrapper}>
              {renderSizeGuideLinks()}
            </span>
          </div>

          <hr className={styles.sizeSelectorDivider} />
        </div>
      </SideDrawer>

      {/* Size Guide Modal */}
      <SizeGuide
        isOpen={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
        primaryTitle={sizeGuideInfo.primaryTitle}
        primaryDescription={sizeGuideInfo.primaryDescription}
        secondaryTitle={sizeGuideInfo.secondaryTitle}
        secondaryDescription={sizeGuideInfo.secondaryDescription}
        items={sizeGuideInfo.items}
      />
    </div>
  );
};

export default SizeSelector;
