import { PlpContent, StoriesResultPage } from "@components/module";
import fetchStandardPageData from "@utils/cms/page/fetchStandardPageData";
import { getSearchResults } from "@utils/sfcc-connector/dataService";
import { GetServerSidePropsContext, InferGetServerSidePropsType } from "next";
import { toTitleCase } from "@utils/helpers";
import Layout from "@components/layout";
import { getProducts } from "@utils/sfcc-connector/dataService";
import Typography from "@components/module/typography";
import styles from "./searchStyle.module.scss";
import { createAppContext } from "@contexts/appContext";
import { fetchAllAmplienceContent } from "@utils/cms/amplience";

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const { t, q } = context.query;
  const query = Array.isArray(q) ? q[0] : q || "";
  const tab = Array.isArray(t) ? t[0] : t || "";

  const data = await fetchStandardPageData(
    {
      content: {
        page: { key: "/" },
      },
    },
    context
  );

  const results = await getSearchResults({
    method: "GET",
    query: query,
    categoryId: tab,
  });

  const isStories = t === "stories";

  let searchResult = null;

  if (isStories) {
    const { cms } = await createAppContext();
    searchResult = await fetchAllAmplienceContent({
      schema: "https://seddiqi.amplience.com/page/blog-page",
      hubName: cms.hubName,
      searchPhrase: query,
    });
  } else {
    const results = await getSearchResults({
      method: "GET",
      query: query,
      categoryId: tab,
    });

    const productIds = results?.response?.hits?.map((product) =>
      product.productId.replace(/\//g, "%2F")
    );

    if (productIds && productIds.length > 0) {
      const productsResponse = await getProducts({
        pids: productIds.join(","),
        method: "POST",
      });
      searchResult = {
        hits: productsResponse?.data,
        total: productsResponse?.data?.length,
      };
    }
  }

  return {
    props: {
      ...data,
      query,
      tab,
      searchResult: searchResult ?? null,
    },
  };
}

export default function SearchPage(
  props: InferGetServerSidePropsType<typeof getServerSideProps>
) {
  const { query, tab, searchResult } = props;

  const isStories = tab === "stories";

  if (!searchResult) {
    return null;
  }

  if (isStories) {
    return (
      <div className="main-content">
        <Typography variant="h1" className={styles.searchResultLabel}>
          {`Results for '${query}' in ${toTitleCase(tab)}`}
        </Typography>
        <StoriesResultPage storiesResults={searchResult} />
      </div>
    );
  }

  return (
    <div className="main-content">
      <Typography variant="h1" className={styles.searchResultLabel}>
        {`Results for '${query}' in ${toTitleCase(tab)}`}
      </Typography>
      <PlpContent products={searchResult} productGridContent={null}  isSearchPage/>
    </div>
  );
}

SearchPage.Layout = Layout;
