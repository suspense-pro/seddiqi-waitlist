import { NextApiRequest, NextApiResponse } from "next";
import { Product, Search } from "commerce-sdk";
import initializeShopperConfig, {
  clientConfig,
} from "@utils/sfcc-connector/config";
import { createAppContext } from "@contexts/appContext";
import { getCustomPreferenceValue } from "@utils/sfcc-connector/dataService";
import { fetchAllAmplienceContent } from "@utils/cms/amplience";

export type CmsRequest = {
  filterBy: { path: string; value: any }[];
  page?: {
    size: number;
    cursor?: string;
  };
};

interface ExtractedContent {
  image: { imageSrc: string; altText: string };
  title: string | null;
}

async function getAllProductsByIdsParallel(
  shopperProductsClient: any,
  ids: string[],
  chunkSize = 5
): Promise<any[]> {
  if (!ids || ids.length === 0) return [];

  const chunks: string[][] = [];
  for (let i = 0; i < ids.length; i += chunkSize) {
    chunks.push(ids.slice(i, i + chunkSize));
  }

  try {
    const promises = chunks.map(async (chunk) => {
      const { data } = await shopperProductsClient.getProducts({
        parameters: { ids: chunk.join(",") },
      });
      return data;
    });

    const results = await Promise.all(promises);

    return results.flat();
  } catch (err) {
    console.error("Error fetching product chunks:", err);
    throw err;
  }
}

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  const requestMethod = req.method;
  const categoryId = (req.query.cgid as string) ?? "";
  const searchPhrase = (req.query.search as string) ?? "";
  const query = req.query.api ?? "";
  const action = req.query.action ?? "";
  const locale = req.query.locale ?? "en-AE";

  switch (query) {
    case "search":
      try {
        if (requestMethod === "GET" && action === "getProducts") {
          const limit =
            req.query.limit === "undefined" ? 25 : Number(req.query.limit);
          const configWithAuth = await initializeShopperConfig();
          const accessToken = configWithAuth.access_token;
          clientConfig.headers["authorization"] = `Bearer ${accessToken}`;
          const refineParams = [`cgid=${categoryId}`];
          let popularSearch: any = null,
            popularBrands: any = null;
          /** search query is empty :  selecting category tabs
           * get the category id i.e. Watches or Jewellery
           * get the popular brands and recent search from the custom preferences
           */
          if (searchPhrase === "") {
            if (categoryId.toLowerCase().indexOf("watches") !== -1) {
              popularSearch = await getCustomPreferenceValue({
                method: "GET",
                preferenceId: "watchesPopularSearch",
              });
              popularBrands = await getCustomPreferenceValue({
                method: "GET",
                preferenceId: "watchesPopularBrands",
              });
            } else {
              popularSearch = await getCustomPreferenceValue({
                method: "GET",
                preferenceId: "jewelleryPopularSearch",
              });
              popularBrands = await getCustomPreferenceValue({
                method: "GET",
                preferenceId: "jewelleryPopularBrands",
              });
            }
            popularSearch = !popularSearch.isError
              ? popularSearch.response
              : null;
            popularBrands = !popularBrands.isError
              ? popularBrands.response
              : null;
          }

          const options = {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
            parameters: {
              organizationId: clientConfig.parameters.organizationId,
              siteId: clientConfig.parameters.siteId,
              refine: refineParams,
              q: searchPhrase,
              limit: limit,
            },
          };

          const shopperSearchClient = new Search.ShopperSearch(clientConfig);
          const productResults = await shopperSearchClient.productSearch(
            options
          );
          productResults.popularSearch = popularSearch;
          productResults.popularBrands = popularBrands;

          if (productResults.total > 0) {
            // console.log("Search Result(s): " + JSON.stringify(productResults, null, 4));
            return res
              .status(200)
              .json({ isError: false, response: productResults });
          } else {
            // console.log("No matching result found");
            return res
              .status(404)
              .json({ isError: true, response: productResults });
          }
        }
      } catch (err) {
        console.error("SFCC error getProducts:", err?.response?.data || err);
        return res.status(500).json({ error: "Internal server error" });
      }
      break;
    case "suggestion":
      if (requestMethod === "GET" && action === "getSuggestions") {
        try {
          const configWithAuth = await initializeShopperConfig();
          const accessToken = configWithAuth.access_token;
          clientConfig.headers["authorization"] = `Bearer ${accessToken}`;

          const shopperSearchClient = new Search.ShopperSearch(clientConfig);

          const suggestionOptions = {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
            parameters: {
              organizationId: clientConfig.parameters.organizationId,
              siteId: clientConfig.parameters.siteId,
              q: searchPhrase,
            },
          };

          const productSearchOptions = {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
            parameters: {
              organizationId: clientConfig.parameters.organizationId,
              siteId: clientConfig.parameters.siteId,
              q: `*${searchPhrase}*`,
              limit: 100,
            },
          };

          const [searchSuggestions, productResults] = await Promise.all([
            shopperSearchClient.getSearchSuggestions(suggestionOptions),
            shopperSearchClient.productSearch(productSearchOptions),
          ]);

          const productIds =
            productResults?.hits?.map((p) => p.productId) || [];
          let enrichedProducts: any[] = [];

          if (productIds.length) {
            const shopperProductsClient = new Product.ShopperProducts(
              clientConfig
            );
            const fullProducts = await getAllProductsByIdsParallel(
              shopperProductsClient,
              productIds
            );

            enrichedProducts = fullProducts.map((p) => ({
              ...p,
              category: p?.c_groupName || null,
            }));
          }

          const categorySuggestions = Array.from(
            new Set(
              enrichedProducts
                .map((p) => p.c_groupName || p.c_subGroupName || p.category)
                .filter(Boolean)
            )
          ).map((value) => ({
            completed: false,
            corrected: false,
            exactMatch: false,
            value,
          }));

          searchSuggestions.productSuggestions = {
            products: enrichedProducts,
            suggestedPhrases: [],
            suggestedTerms: [],
            categorySuggestions,
          };

          const lowerQuery = searchPhrase.toLowerCase();
          const seenPhrases = new Set<string>();

          const derivedPhrases: string[] = [];

          enrichedProducts.forEach((p) => {
            const attributes = [
              p.name,
              p.id,
              p.c_family,
              p.c_model,
              p.c_brandName,
              p.c_finalDesc,
              p.shortDescription,
              p.longDescription,
              p.c_productLine,
              p.c_edition,
              p.c_subGroupName,
              p.c_additionalField1,
              p.displayName,
            ].filter(Boolean);

            attributes.forEach((attr) => {
              const value = String(attr).trim();
              if (value && value.toLowerCase().includes(lowerQuery)) {
                if (!seenPhrases.has(value.toLowerCase())) {
                  seenPhrases.add(value.toLowerCase());
                  derivedPhrases.push(value);
                }
              }
            });
          });

          searchSuggestions.productSuggestions.suggestedPhrases =
            derivedPhrases.map((phrase) => ({
              phrase,
              exactMatch: phrase.toLowerCase() === searchPhrase.toLowerCase(),
            }));

          const productDerivedTerms = [
            {
              originalTerm: searchPhrase,
              terms: derivedPhrases.map((value) => ({
                completed: false,
                corrected: false,
                exactMatch: value.toLowerCase() === lowerQuery,
                value,
              })),
            },
          ];

          const mergedSuggestedTerms = [
            ...(searchSuggestions?.suggestedTerms || []),
            ...productDerivedTerms,
          ];

          const uniqueTermMap = new Map<string, any>();
          mergedSuggestedTerms.forEach((group) => {
            group.terms.forEach((term: any) => {
              const key = term.value.toLowerCase();
              if (!uniqueTermMap.has(key)) uniqueTermMap.set(key, term);
            });
          });

          searchSuggestions.suggestedTerms = [
            {
              originalTerm: searchPhrase,
              terms: Array.from(uniqueTermMap.values()),
            },
          ];

          return res.status(200).json({
            isError: false,
            response: searchSuggestions,
          });
        } catch (err) {
          console.error(
            "SFCC error getSuggestions:",
            err?.response?.data || err
          );
          return res.status(500).json({ error: "Internal server error" });
        }
      }
      break;
    case "content":
      try {
        if (requestMethod === "POST" && action === "contentSearch") {
          const { cms } = await createAppContext();
          const content = await fetchAllAmplienceContent({
            schema: "https://seddiqi.amplience.com/page/blog-page",
            hubName: cms.hubName,
            searchPhrase,
          });

          return res.status(200).json({ isError: false, response: content });
        }
      } catch (err) {
        console.error(
          "Amplience error contentSearch:",
          err?.response?.data || err
        );
        res.status(500).json({
          isError: true,
          body: JSON.stringify({ msg: err }),
        });
      }
      break;
    default:
      return res.status(400).json({ isError: true });
  }
};

export default handler;
