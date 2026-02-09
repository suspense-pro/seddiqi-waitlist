import React, { useContext, useState } from "react";
import styles from "./storiesResultPage.module.scss";
import Typography from "../../typography";
import StoryCard from "../../cards/storyCard";
import { Button } from "@components/module";
import { plpContentTexts } from "@utils/data/english-arabic-static-data";
import { LanguageContext } from "@contexts/languageContext";

const ITEMS_PER_PAGE = 24;

const StoriesResultPage = ({ storiesResults }) => {
  const { language } = useContext(LanguageContext);
  const texts = plpContentTexts[language];
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  const handleLoadMore = () => {
    setVisibleCount((prev) =>
      Math.min(prev + ITEMS_PER_PAGE, storiesResults.length)
    );
  };

  const displayedStories = storiesResults.slice(0, visibleCount);

  return (
    <div className={styles.storiesContainer}>
      <div className={styles.storyCards}>
        {storiesResults.map((story, index) => (
          <div className={styles.storyCardStyles} key={index}>
            <StoryCard
              item={story}
              className={styles.storiesSearchResultStoryCard}
            />
            <div className={styles.buttonContainer}>
              <Button
                isLink={true}
                className={styles.storyBtn}
                title={"Discover The Collection"}
                link={story?.pageLink}
                type={"plain"}
                color={"black-dark"}
              />
            </div>
          </div>
        ))}
      </div>
      <div className={styles.resultFooter}>
        <p>
          {" "}
          {`Showing ${displayedStories.length} out of ${
            storiesResults.length
          } ${storiesResults.length === 1 ? "story" : "stories"}`}
        </p>
        {visibleCount < storiesResults.length && (
          <Button
            title={texts?.loadMoreText}
            type="solid"
            color="metallic"
            clickHandler={handleLoadMore}
          />
        )}
      </div>
    </div>
  );
};

export default StoriesResultPage;
