import { ContentClient, ContentItem, ContentBody } from "dc-delivery-sdk-js";
import { defaultClientConfig } from "./defaultClientConfig";
import { standardizeLocale } from "@utils/helpers";

const client = new ContentClient(defaultClientConfig);

export type AmplienceSummary = {
  image: { imageSrc: string | null; altText: string | null };
  heading: string | null;
  description: string | null;
  pageLink: string;
  lastModified: string | null;
};

export const getContentItemById = async (
  slotId: string
): Promise<ContentItem> => {
  return (await client.getContentItemById(slotId)).toJSON();
};

export const getContentItemByKey = async (
  slotName: string
): Promise<ContentItem> => {
  return (await client.getContentItemByKey(slotName)).toJSON();
};

export const getContentItemsByArrayIds = async (
  slotId: string[]
): Promise<any> => {
  return client.getContentItemsById(slotId);
};

export const getContentItemByArrayKeys = async (
  slotName: string[]
): Promise<any> => {
  return client.getContentItemsByKey(slotName);
};

export const getHierarchyChildren = async (parentId: string): Promise<any> => {
  let data = (
    await client
      .filterBy("/_meta/hierarchy/parentId", parentId)
      .request({ depth: "all", format: "inlined" })
  ).responses;

  let arr = [];
  data.map(({ content }: any) => {
    arr.push({ ...content });
  });

  return arr;
};

export const fetchAllBrandPages = async (locale = "en-AE") => {
  try {
    let allPages: any[] = [];
    let cursor: string | undefined = undefined;
    let pageCount = 0;

    do {
      pageCount++;

      console.log({ locale });

      const query = client.filterBy(
        "/_meta/schema",
        "https://seddiqi.amplience.com/page/brand-page"
      );

      if (cursor) {
        query.page(12, cursor);
      } else {
        query.page(12);
      }

      const results = await query.request({ depth: "root", format: "inlined" });

      console.log({ results });

      if (results?.responses) {
        const pages = results.responses.map(({ content }: any) => content);
        allPages = [...allPages, ...pages];
      }

      cursor = results?.page?.nextCursor;
    } while (cursor);

    return allPages;
  } catch (error) {
    console.error("❌ Error fetching all pages:", error);
    throw error;
  }
};

export async function fetchAllAmplienceContent({
  schema,
  hubName,
  searchPhrase,
}: {
  schema: string;
  hubName: string;
  searchPhrase?: string;
}): Promise<AmplienceSummary[]> {
  const host = `${hubName}.cdn.content.amplience.net`;
  const parameters = { depth: "all", format: "inlined" };
  const request = { filterBy: [{ path: "/_meta/schema", value: schema }] };
  const body = JSON.stringify({ ...request, parameters });

  async function safeFetch(url: string, options: RequestInit, retries = 2, timeoutMs = 10000): Promise<any | null> {
    let attempt = 0;

    while (attempt <= retries) {
      try {
        attempt++;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), timeoutMs);

        const response = await fetch(url, { ...options, signal: controller.signal });
        clearTimeout(timeout);

        if (!response.ok) {
          console.warn(
            `[Amplience] Fetch failed (${response.status}): ${response.statusText} (attempt ${attempt})`
          );
          if (attempt > retries) return null;
          await new Promise((res) => setTimeout(res, 1000 * attempt));
          continue;
        }

        const json = await response.json();
        if (!json || typeof json !== "object") {
          console.warn("[Amplience] Invalid JSON response");
          return null;
        }

        return json;
      } catch (error: any) {
        if (error.name === "AbortError") {
          console.warn(`[Amplience] Timeout after ${timeoutMs}ms (attempt ${attempt})`);
        } else {
          console.warn(`[Amplience] Error on attempt ${attempt}: ${error.message}`);
        }

        if (attempt > retries) return null;
        await new Promise((res) => setTimeout(res, 1000 * attempt));
      }
    }

    return null;
  }

  const fetchAllPages = async (): Promise<any[]> => {
    const allResponses: any[] = [];
    let cursor: string | undefined = undefined;
    let page = 1;

    do {
      const url = `https://${host}/content/filter${cursor ? `?cursor=${cursor}` : ""}`;
      const options: RequestInit =
        cursor && page > 1
          ? { method: "GET", headers: { "Content-Type": "application/json" } }
          : { method: "POST", headers: { "Content-Type": "application/json" }, body };

      const json = await safeFetch(url, options);
      if (!json) break;

      const responses = json.responses || [];
      if (responses.length === 0) {
        console.warn(`[Amplience] Empty response page ${page}`);
        break;
      }

      allResponses.push(...responses);
      cursor = json.cursorNext;
      page++;
    } while (cursor);

    return allResponses;
  };

  let allContent = await fetchAllPages();

  if (searchPhrase?.trim()) {
    const lowerSearch = searchPhrase.toLowerCase().trim();

    const flattenObjectStrings = (obj: any): string[] => {
      const values: string[] = [];
      const traverse = (input: any): void => {
        if (!input) return;
        if (Array.isArray(input)) input.forEach(traverse);
        else if (typeof input === "object") Object.values(input).forEach(traverse);
        else if (typeof input === "string") {
          const clean = input.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().toLowerCase();
          if (clean) values.push(clean);
        }
      };
      traverse(obj);
      return values;
    };

    allContent = allContent.filter((item: any) => {
      const contentData = item?.content ?? {};
      const components = contentData?.contentComponents ?? [];
      const searchableStrings = [
        ...flattenObjectStrings(contentData),
        ...flattenObjectStrings(components),
      ];
      return searchableStrings.some(
        (val) => val.includes(lowerSearch) || val.includes(`${lowerSearch}s`)
      );
    });
  }

  const getDate = (item: any): number => {
    const meta = item?.content?._meta ?? {};
    const dateStr =
      meta.lastModifiedDate ||
      meta.updatedAt ||
      meta.publishedDate ||
      meta.createdDate ||
      meta.lastModified ||
      null;
    const date = dateStr ? new Date(dateStr).getTime() : 0;
    return isNaN(date) ? 0 : date;
  };
  allContent.sort((a, b) => getDate(b) - getDate(a));

  const extractContentSummary = (obj: any) => {
    let imageSrc: string | null = null;
    let altText: string | null = null;
    let title: string | null = null;
    let description: string | null = null;

    const traverse = (input: any): void => {
      if ((imageSrc && title && description) || input == null) return;

      if (Array.isArray(input)) {
        for (const it of input) {
          if (imageSrc && title && description) break;
          traverse(it);
        }
      } else if (typeof input === "object") {
        const schema = input._meta?.schema || "";

        if (
          !imageSrc &&
          typeof schema === "string" &&
          schema.includes("image-link") &&
          input.defaultHost &&
          input.endpoint &&
          input.name
        ) {
          imageSrc = `https://${input.defaultHost}/i/${input.endpoint}/${input.name}`;
          altText = input.name || null;
        }

        if (!title) {
          const titleCandidate = input.mainTitle || input.heading || input.title;
          if (typeof titleCandidate === "string" && titleCandidate.trim() !== "")
            title = titleCandidate;
        }

        if (!description) {
          if (Array.isArray(input.description)) {
            const descData = input.description
              .map((d: any) => d?.data)
              .find((d: any) => typeof d === "string" && d.trim() !== "");
            if (descData) description = descData;
          }

          if (Array.isArray(input.shortDescriptionText)) {
            const descText = input.shortDescriptionText.find(
              (txt: any) => typeof txt === "string" && txt.trim() !== ""
            );
            if (descText) description = descText;
          }

          if (
            !description &&
            typeof input.description === "string" &&
            input.description.trim() !== ""
          ) {
            description = input.description;
          }
        }

        for (const value of Object.values(input)) {
          if (imageSrc && title && description) break;
          traverse(value);
        }
      }
    };

    traverse(obj);
    return { imageSrc, altText, title, description };
  };

  const mapped: AmplienceSummary[] = (allContent || []).map((item: any) => {
    const { imageSrc, altText, title, description } = extractContentSummary(item?.content);

    return {
      image: { imageSrc, altText },
      heading: title,
      description,
      pageLink: item?.content?._meta?.deliveryKey || "",
      lastModified: item?.content?._meta?.lastModifiedDate || null,
    };
  });

  return mapped;
}