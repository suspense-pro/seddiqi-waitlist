import React from "react";
import styles from "./storiesResults.module.scss";
import Typography from "../../typography";
import StoryCard from "../../cards/storyCard";
import { Button } from "@components/module";
import { useRouter } from "next/router";
import { useSearchContext } from "@contexts/searchContext";

const StoriesResults = ({ storiesResults, searchTerm, closeSearch }) => {
  const router = useRouter();

  const handleViewAllClick = () => {
    closeSearch();
    const path = `/search?t=stories&q=${searchTerm}`;
    router.push(path, undefined, { scroll: true });
  };

  return (
    <div className={styles.storiesContainer}>
      <Typography variant="p" className={styles.searchStoryTitle}>
        {searchTerm ? `Recommended ${searchTerm} Stories` : 'Latest Stories'} 
      </Typography>
      <div className={styles.storyCards}>
        {storiesResults.slice(0, 6).map((story, index) => (
          <div className={styles.storyCard} key={index}>
            <StoryCard item={story} closeSearch={closeSearch}/>
          </div>
        ))}
      </div>
      {storiesResults.length > 6 && (
        <div className={styles.viewAllBtnContainer}>
          <Button
            isLink={false}
            link={""}
            className={styles.viewAllBtn}
            title={"View All"}
            color="black_dark"
            type={"plain"}
            clickHandler={handleViewAllClick}
          />
        </div>
      )}
    </div>
  );
};

export default StoriesResults;