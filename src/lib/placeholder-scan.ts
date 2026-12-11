export const findPlaceholderLeaks = (
  html: string,
  fakeStrings: readonly string[],
  badgePrefix: string
): string[] =>
  ["data-placeholder", badgePrefix, ...fakeStrings].filter(
    (marker) => marker !== "" && html.includes(marker)
  );
