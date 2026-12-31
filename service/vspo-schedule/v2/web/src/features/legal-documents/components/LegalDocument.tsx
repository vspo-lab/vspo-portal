import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { AgreementDocument } from "@/features/shared/components/Templates";
import { getMarkdownContent } from "@/lib/markdown";

type LegalDocumentProps = {
  locale: string;
  slug: "terms" | "privacy-policy";
};

/**
 * Renders a legal document from its Markdown source on the server.
 * @precondition `/content/{locale}/legal/{slug}.md` exists; Japanese is the fallback.
 * @postcondition External links open in a new tab.
 * @idempotent true
 */
export const LegalDocument = async ({ locale, slug }: LegalDocumentProps) => {
  const document = await getMarkdownContent(locale, "legal", slug);
  if (!document) {
    notFound();
  }

  return (
    <AgreementDocument>
      <ReactMarkdown
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {document.content}
      </ReactMarkdown>
    </AgreementDocument>
  );
};
