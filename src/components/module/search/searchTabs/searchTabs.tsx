import React from "react";
import styles from "./searchTabs.module.scss";

interface Props {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  results: {
    watches: string[];
    jewellery: string[];
    stories?: string[]
  };
}

const SearchTabs = ({ activeTab, setActiveTab, results }: Props) => {
  return (
    <div className={`${styles.tabs} ${styles.tabsContainer}`}>
      {["Watches", "Jewellery", "Stories"].map((tab) => (
        <div
          key={tab}
          className={`${styles.tab} ${
            activeTab === tab.toLowerCase() ? styles.active : ""
          }`}
          onClick={() => setActiveTab(tab.toLowerCase())}
        >
          <h5 className={styles[`${tab.toLowerCase()}Tab`]}>
            {tab.toUpperCase()}{" "}
            {
              (results[tab.toLowerCase()]?.length ?? 0) < 1
                ? ""
                : <span className={styles.count}>{`(${results[tab.toLowerCase()]?.length})`}</span>
            }
          </h5>
        </div>
      ))}
    </div>
  );
};

export default SearchTabs;
