import React, { useState, useEffect, useMemo, useRef, useContext } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Range } from "react-range";
import styles from "./priceRangeFilter.module.scss";
import Typography from "@components/module/typography";
import { formatCurrency } from "@utils/helpers/formatCurrency";
import { plpContentTexts } from "@utils/data/english-arabic-static-data";
import { LanguageContext } from "@contexts/languageContext";
import { useDebounceFn } from "@utils/useCustomHooks";
import { useDictionary } from "@contexts/dataDictionaryContext";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const dataFromServer = {
  values: {
    "250": 22,
    "500": 198,
    "1000": 55,
    "1500": 111,
    "2000": 78,
    "3000": 67,
    "4000": 59,
    "5000": 28,
    "7500": 28,
    "10000": 21,
    "12500": 19,
    "15000": 111,
    "20000": 25,
    "25000": 15,
    "30000": 67,
    "40000": 150,
    "50000": 3,
    "50001": 70,
    "55000": 120,
    "60000": 16,
    "65000": 8,
    "70000": 22,
    "75000": 18,
    "80000": 14,
    "85000": 300,
    "90000": 5,
    "95000": 9,
    "100000": 17,
    "105000": 4,
    "110000": 2,
    "115000": 6,
  },
};

interface PriceRangeFilterProps {
  priceData: unknown;
  selectedRange?: string;
  onRangeSelect?: (range: string) => void;
  absoluteRange?: [number, number] | undefined;
}
const PriceRangeFilter: React.FC<PriceRangeFilterProps> = ({
  priceData = {},
  selectedRange = "",
  onRangeSelect,
  absoluteRange,
}) => {
  const [absMin, absMax] = absoluteRange
    ? [0, Math.min(500000, absoluteRange[1])]
    : [0, 500000];

  const hasInteractedRef = useRef(false);
  const { language } = useContext(LanguageContext);
  const dictionary = useDictionary();

  const priceBuckets = useMemo<Record<string, number>>(() => {
    if (!priceData) return {};
    if (Array.isArray(priceData)) {
      return priceData.reduce((acc, cur: any) => {
        if (cur?.label !== undefined && cur?.hitCount !== undefined) {
          acc[cur.label] = cur.hitCount;
        }
        return acc;
      }, {} as Record<string, number>);
    }
    return priceData as Record<string, number>;
  }, [priceData]);

  const prices = useMemo(() => {
    const nums = Object.keys(priceBuckets)
      .map(Number)
      .filter((n) => !Number.isNaN(n));

    nums.push(absMin, absMax);

    return Array.from(new Set(nums)).sort((a, b) => a - b);
  }, [priceBuckets, absMin, absMax]);

  const pricesWithAbs = useMemo(() => {
    const merged = new Set(prices);
    merged.add(absMin);
    merged.add(absMax);
    return Array.from(merged).sort((a, b) => a - b);
  }, [prices, absMin, absMax]);

  const debouncedRangeSelect = useDebounceFn((val) => {
    const clamped: [number, number] = [
      Math.max(absMin, val[0]),
      Math.min(absMax, val[1]),
    ];
    onRangeSelect?.(`${clamped[0]}-${clamped[1]}`);
  }, 300);

  const [priceRange, setPriceRange] = useState<[number, number]>(() => {
    if (selectedRange) {
      const [minSel, maxSel] = selectedRange.split("-").map(Number);
      return [Math.max(absMin, minSel), Math.min(absMax, maxSel)];
    }
    return [absMin, absMax];
  });

  useEffect(() => {
    if (!selectedRange) {
      hasInteractedRef.current = false;
      setPriceRange([absMin, absMax]);
      return;
    }

    const [minSel, maxSel] = selectedRange.split("-").map(Number);
    setPriceRange([Math.max(absMin, minSel), Math.min(absMax, maxSel)]);
  }, [selectedRange, absMin, absMax, prices]);

  if (pricesWithAbs.length === 0) return null;

  const getBarColour = (price: number) => {
    return price >= priceRange[0] && price <= priceRange[1]
      ? "#464f4a"
      : "#CCCBC7";
  };

  const chartData = {
    labels: prices,
    datasets: [
      {
        label: "",
        data: prices.map((p) => priceBuckets[p] || 0),
        backgroundColor: prices.map(getBarColour),
        barThickness: 1,
      },
    ],
  };

  const chartOptions = {
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          display: false,
        },
        ticks: {
          display: false,
        },
        border: {
          display: false,
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          display: false,
        },
        border: {
          display: false,
        },
      },
    },
    plugins: {
      legend: {
        display: false,
      },
    },
    layout: {
      padding: {
        top: 10,
        bottom: 10,
      },
    },
  };

  return (
    <div className={styles.container}>
      <div>
        {/* TODO: Activate once pricelist object can be fetched from SFCC */}
        {/* <div className={styles.histogram}>
          <Bar data={chartData} options={chartOptions} />
        </div> */}

        {prices.length > 1 && (
          <div className={styles.rangeSlider}>
            <Range
              step={dictionary["rangeStep"] ?? 5000}
              min={absMin}
              max={absMax}
              values={priceRange}
              onChange={(v) => {
                console.log("drag", v);
                hasInteractedRef.current = true;
                setPriceRange(v as [number, number]); // 🔑 keep updating state
                debouncedRangeSelect(v);
              }}
              renderTrack={({ props, children }) => {
                const { key, ...trackProps } = props as any;
                const [min, max] = priceRange;
                const leftPct = ((min - absMin) / (absMax - absMin)) * 100;
                const rightPct = ((max - absMin) / (absMax - absMin)) * 100;
                return (
                  <div
                    key={key}
                    {...trackProps}
                    style={{
                      ...props.style,
                      height: "2px",
                      width: "100%",
                      background: `linear-gradient(to right, #ccc 0%, #ccc ${leftPct}%, #000 ${leftPct}%, #000 ${rightPct}%, #ccc ${rightPct}%, #ccc 100%)`,
                    }}
                  >
                    {children}
                  </div>
                );
              }}
              renderThumb={({ props }) => {
                const { key, ...thumbProps } = props as any;
                return (
                  <div
                    key={key}
                    {...thumbProps}
                    style={{
                      ...props.style,
                    }}
                    className={styles.renderThumb}
                  />
                );
              }}
            />
          </div>
        )}

        <div className={styles.labelContainer}>
          <div>
            <Typography align="left" variant="p" className={styles.labels}>
              {plpContentTexts[language]?.minPrice}
            </Typography>
            <Typography align="left" variant="p" className={styles.price}>
              {formatCurrency(priceRange[0])}
            </Typography>
          </div>
          <div className={styles.rightAligned}>
            <Typography align="left" variant="p" className={styles.labels}>
              {plpContentTexts[language]?.maxPrice}
            </Typography>
            <Typography align="left" variant="p" className={styles.price}>
              {formatCurrency(priceRange[1])}
            </Typography>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PriceRangeFilter;
