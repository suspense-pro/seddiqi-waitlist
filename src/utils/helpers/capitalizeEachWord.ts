
export const capitalizeEachWord = (str: string, title?: string): string => {
    const titleToLowerCase = title?.toLowerCase();
    if (!str) return "";
    if (titleToLowerCase?.includes("complication") || titleToLowerCase?.includes("caliber")) return str;
    return str
        .toLowerCase()
        .split(" ")
        .map((word) => 
            (word.charAt(0).toUpperCase() + word.slice(1)).replace("Mm", "mm")
        )
        .join(" ");
};