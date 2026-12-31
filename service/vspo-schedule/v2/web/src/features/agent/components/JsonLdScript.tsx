import type { JsonLd } from "@/features/agent/api/jsonLd";

/**
 * Render a JSON-LD script, escaping "<" so it cannot close the script tag.
 * @precondition data is JSON-serializable structured data.
 * @postcondition Emits a single application/ld+json script element.
 */
export const JsonLdScript = ({ data }: { data: JsonLd }) => {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
};
