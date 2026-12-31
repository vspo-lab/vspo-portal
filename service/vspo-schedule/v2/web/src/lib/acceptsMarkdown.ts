/**
 * Tell whether an Accept header asks for Markdown by name.
 * @postcondition Returns false for wildcards and for `text/markdown;q=0`.
 * @idempotent Yes - pure function.
 */
export const acceptsMarkdown = (accept: string | null): boolean =>
  (accept ?? "")
    .toLowerCase()
    .split(",")
    .map((range) => range.split(";").map((part) => part.trim()))
    .some(
      ([type, ...params]) =>
        type === "text/markdown" &&
        !params.some((param) => /^q=0(\.0*)?$/.test(param)),
    );
