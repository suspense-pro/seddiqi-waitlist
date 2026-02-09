import { TechSpecsData } from "@utils/models/pdpTabs";

function getTypeOfLock(data) {
  const object = {label: "", value: ""};

  if (data.hasOwnProperty("c_strapDescription") && data.hasOwnProperty("c_strapMaterial") && data.hasOwnProperty("c_strapTypeOfLock")) {
    object.label = "Strap Lock";
    object.value = data.c_strapTypeOfLock;
    return object;
  }

  if (data.hasOwnProperty("c_braceletDescription") && data.hasOwnProperty("c_braceletMaterial") && data.hasOwnProperty("c_typeOfLock")) {
    object.label = "Bracelet Lock";
    object.value = data.c_typeOfLock;
    return object;
  }

  return object;
}

function getStrapDescription(data) {
  const object = {label: "", value: ""};

  if (data.hasOwnProperty("c_strapDescription")) {
    object.label = "Strap Details";
    object.value = data.c_strapDescription;
    return object;
  }

  if (data.hasOwnProperty("c_braceletDescription")) {
    object.label = "Bracelet Details";
    object.value = data.c_braceletDescription;
    return object;
  }

  return object;
}

function getMaterialDescription(data) {
  const object = {label: "", value: ""};

  if (data.hasOwnProperty("c_strapMaterial")) {
    object.label = "Strap Material";
    object.value = data.c_strapMaterial;
    return object;
  }

  if (data.hasOwnProperty("c_braceletMaterial")) {
    object.label = "Bracelet Material";
    object.value = data.c_braceletMaterial;
    return object;
  }

  return object;
}

function getComplication(data) {
  const complicationOne = data.hasOwnProperty("c_complication1");
  const complicationTwo = data.hasOwnProperty("c_complication2");

  if (complicationOne && complicationTwo) {
    return `${data.c_complication1}, ${data.c_complication2}`;
  } 
  
  if (complicationOne) {
    return data.c_complication1;
  } 
  
  if (complicationTwo) {
    return data.c_complication2;
  }

  return null;
}

const transformTechSpecsDetails = (data: any): TechSpecsData => {
  const isWatches = data?.c_groupName?.toLowerCase().includes("watch") || data?.c_groupName?.toLowerCase().includes("clock");

  const gemStoneKeys = [
    "c_ringTotalCarat",
    "c_setsTotalCarat",
    "c_ankTotalCarat",
    "c_broTotalCarat",
    "c_earTotalCarat",
    "c_neckTotalCarat",
    "c_boTotalCarat",
    "c_clipTotalCarat",
    "c_charTotalCarat",
    "c_earTotalCarat",
    "c_pendTotalCarat",
  ];

  const gemStoneKey = gemStoneKeys.find(key => key in data);
  const gemStone= gemStoneKey ? data[gemStoneKey] : null;

  const productImageUrlLink = data.imageGroups?.[0]?.images?.[0]?.link ?? null;
  const firstGroup = data.imageGroups?.[0];
  const images = firstGroup?.images ?? [];
  const productImageUrlLinkGreaterThanThree = images.length >= 3 ? images[images.length - 1]?.link : null;
  
  return {
    tabsData: [
      {
        id: 1,
        tabTitle: "Dial",
        specs: [
          {
            title: "Dial Type",
            description: data.hasOwnProperty("c_dialType")
              ? data.c_dialType
              : null,
          },
          {
            title: "Dial Material",
            description: data.hasOwnProperty("c_dialMaterial")
              ? data.c_dialMaterial
              : null,
          },
        ],
        productImageUrl: data.hasOwnProperty("c_caseTabImage")
          ? data.c_caseTabImage
          : productImageUrlLink,
      },
      {
        id: 2,
        tabTitle: "Movement",
        specs: [
          {
            title: "Movement",
            description: data.hasOwnProperty("c_movement1")
              ? data.c_movement1
              : null,
          },
          {
            title: "Complication",
            description: getComplication(data),
          },
        ],
        productImageUrl: data.hasOwnProperty("c_movementTabImage")
          ? data.c_movementTabImage
          : productImageUrlLink,
      },
      {
        id: 3,
        tabTitle: "Case",
        specs: [
          {
            title: "Case Diameter",
            description: data.hasOwnProperty("c_size")
              ? data.c_size + " mm"
              : null,
          },
          {
            title: "Water Resistance",
            description: data.hasOwnProperty("c_waterResistanceDepth")
              ? data.c_waterResistanceDepth
              : null,
          },
        ],
        productImageUrl: data.hasOwnProperty("c_dialTabImage")
          ? data.c_dialTabImage
          : productImageUrlLink,
      },
      {
        id: 4,
        tabTitle: "Bracelet",
        specs: [
          {
            title: `${getStrapDescription(data).label}`,
            description: getStrapDescription(data).value,
          },
          {
            title: `${getMaterialDescription(data).label}`,
            description: getMaterialDescription(data).value,
          },
        ],
        productImageUrl: data.hasOwnProperty("c_braceletTabImage")
          ? data.c_braceletTabImage
          : productImageUrlLinkGreaterThanThree,
      },
    ],
    category: data.c_groupName || null,
    specsData: [
      {
        mainTitle: "DETAIL SPECIFICATIONS",
        specs: [
          {
            id: 1,
            specsTitle: "Dial",
            items: [
              {
                id: 1,
                itemTitle: "Dial Color",
                itemDescription: data.hasOwnProperty("c_dialColour")
                  ? data.c_dialColour
                  : null,
              },
              {
                id: 2,
                itemTitle: "Dial Material",
                itemDescription: data.hasOwnProperty("c_dialMaterial")
                  ? data.c_dialMaterial
                  : null,
              },
              {
                id: 3,
                itemTitle: "Dial Index",
                itemDescription: data.hasOwnProperty("c_dialFigure")
                  ? data.c_dialFigure
                  : null,
              },
              {
                id: 4,
                itemTitle: "Glass Material",
                itemDescription: data.hasOwnProperty("c_glass")
                  ? data.c_glass
                  : null,
              },
              {
                id: 5,
                itemTitle: "Dial Stone Details",
                itemDescription: data.hasOwnProperty("c_dialTypeOfStones1")
                  ? data.c_dialTypeOfStones1
                  : null,
              },
            ],
          },
          {
            id: 2,
            specsTitle: "Movement",
            items: [
              {
                id: 1,
                itemTitle: "Movement",
                itemDescription: data.hasOwnProperty("c_movement1")
                  ? data.c_movement1
                  : null,
              },
              {
                id: 2,
                itemTitle: "Complication",
                itemDescription: getComplication(data),
              },
              {
                id: 3,
                itemTitle: "Power Reserve",
                itemDescription: data.hasOwnProperty("c_powerReserve")
                  ? data.c_powerReserve
                  : null,
              },
              {
                id: 4,
                itemTitle: "Caliber",
                itemDescription: data.hasOwnProperty("c_movementCalibre")
                  ? data.c_movementCalibre
                  : null,
              },
            ],
          },
          {
            id: 3,
            specsTitle: "Case",
            items: [
              {
                id: 1,
                itemTitle: "Case Material",
                itemDescription: data.hasOwnProperty("c_caseMaterial")
                  ? data.c_caseMaterial
                  : null,
              },
              {
                id: 2,
                itemTitle: "Case Diameter",
                itemDescription: data.hasOwnProperty("c_size")
                  ? data.c_size + " mm"
                  : null,
              },
              {
                id: 3,
                itemTitle: "Water Resistance",
                itemDescription:
                  data.c_waterResistance === true
                    ? data.c_waterProofDepthnumber + " meters"
                    : "",
              },
              {
                id: 4,
                itemTitle: "Bezel Type",
                itemDescription: data.hasOwnProperty("c_bezelType")
                  ? data.c_bezelType
                  : null,
              },
              {
                id: 5,
                itemTitle: "Bezel Material",
                itemDescription: data.hasOwnProperty("c_bezelMaterial")
                  ? data.c_bezelMaterial
                  : null,
              },
            ],
          },
          {
            id: 4,
            specsTitle: "Bracelet",
            items: [
              {
                id: 1,
                itemTitle:`${getStrapDescription(data).label}`,
                itemDescription: getStrapDescription(data).value,
              },
              {
                id: 2,
                itemTitle: `${getMaterialDescription(data).label}`,
                itemDescription: getMaterialDescription(data).value,
              },
              {
                id: 3,
                itemTitle: "Buckle Type",
                itemDescription: data.hasOwnProperty("c_buckleType")
                  ? data.c_buckleType
                  : null,
              },
              {
                id: 4,
                itemTitle: "Original Accessories",
                itemDescription: data.hasOwnProperty("c_accessories")
                  ? data.c_accessories
                  : null,
              },
              {
                id: 5,
                itemTitle: `${getTypeOfLock(data).label}`,
                itemDescription: getTypeOfLock(data).value
              },
            ],
          },
        ],
      },
    ],
    nonTabSpecsData: isWatches
      ? [
          {
            nonTabSpecs: [
              {
                id: 1,
                items: [
                  {
                    id: 1,
                    specsTitle: "Dial Color",
                    specsDescription: data.hasOwnProperty("c_dialColour")
                      ? data.c_dialColour
                      : null,
                  },
                ],
              },
              {
                id: 2,
                items: [
                  {
                    id: 1,
                    specsTitle: "Movement",
                    specsDescription: data.hasOwnProperty("c_movement1")
                      ? data.c_movement1
                      : null,
                  },
                ],
              },
              {
                id: 3,
                items: [
                  {
                    id: 1,
                    specsTitle: "Case Material",
                    specsDescription: data.hasOwnProperty("c_caseMaterial")
                      ? data.c_caseMaterial
                      : null,
                  },
                ],
              },
              {
                id: 4,
                items: [
                  {
                    id: 1,
                    specsTitle: "Dial Material",
                    specsDescription: data.hasOwnProperty("c_dialMaterial")
                      ? data.c_dialMaterial
                      : null,
                  },
                ],
              },
              {
                id: 5,
                items: [
                  {
                    id: 1,
                    specsTitle: "Complication",
                    specsDescription: getComplication(data),
                  },
                ],
              },
              {
                id: 6,
                items: [
                  {
                    id: 1,
                    specsTitle: `${getMaterialDescription(data).label}`,
                    specsDescription: getMaterialDescription(data).value,
                  },
                ],
              },
            ],
          },
        ]
      : [
          {
            nonTabSpecs: [
              {
                id: 1,
                items: [
                  {
                    id: 1,
                    specsTitle: "Collection",
                    specsDescription: data.hasOwnProperty("c_family")
                      ? data.c_family
                      : null,
                  },
                ],
              },
              {
                id: 2,
                items: [
                  {
                    id: 1,
                    specsTitle: "Metal",
                    specsDescription: data.hasOwnProperty("c_productMetal")
                      ? data.c_productMetal
                      : null,
                  },
                ],
              },
              {
                id: 3,
                items: [
                  {
                    id: 1,
                    specsTitle: "Gemstone",
                    specsDescription: gemStone,
                  },
                ],
              },
            ],
          },
        ],
  };
};

export { transformTechSpecsDetails };
