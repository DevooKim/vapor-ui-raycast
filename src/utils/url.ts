export const baseUrl = "https://vapor-ui.goorm.io";

export type category = "tokens" | "icons" | "layout" | "components";

export type elements = string | undefined;

export const getUrl = ({ category, item }: { category: category; item: elements }) => {
  switch (category) {
    case "tokens":
      return `${baseUrl}/docs/tokens/${item}`;
    case "icons":
      return `${baseUrl}/docs/icons`;
    case "layout":
      return `${baseUrl}/docs/layout/${item}`;
    case "components":
      return `${baseUrl}/docs/components/${item}`;
    default:
      return baseUrl;
  }
};
