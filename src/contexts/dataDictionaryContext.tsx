// context/DictionaryContext.tsx
import { getContentItemByKey } from "@utils/cms/amplience";
import { ContentItem } from "dc-delivery-sdk-js";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";


export const DictionaryContext = createContext<ContentItem | null>(null);

export function DataDictionaryProvider({ children }: { children: ReactNode }) {
  const [dictionary, setDictionary] = useState<ContentItem | null>(null);

  useEffect(() => {
    async function loadDictionary() {
      try {
        const item = await getContentItemByKey("dataDictionary");
        if (item && typeof item === "object") {
          setDictionary(item);
        } else {
          console.warn("Invalid dictionary structure");
        }
      } catch (err) {
        console.error("Failed to load dictionary:", err);
      }
    }

    loadDictionary();
  }, []);

  return (
    <DictionaryContext.Provider value={dictionary}>
      {children}
    </DictionaryContext.Provider>
  );
}

export const useDictionary = () => useContext(DictionaryContext);
