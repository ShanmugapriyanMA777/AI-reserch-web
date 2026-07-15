// Citation formatters for various academic styles
import type { Citation } from "@/db/schema";

export type DocumentForCitation = {
  title: string;
  authors?: string;
  year?: number;
  filename: string;
  journal?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  publisher?: string;
  url?: string;
};

export function generateCitation(
  doc: DocumentForCitation,
  format: Citation["format"]
): string {
  const author = formatAuthors(doc.authors || "Unknown Author", format);
  const year = doc.year || new Date().getFullYear();
  const title = doc.title;
  const journal = doc.journal || "Journal of Research";
  const volume = doc.volume || "1";
  const issue = doc.issue || "1";
  const pages = doc.pages || "1-20";
  const doi = doc.doi || "10.1000/xyz";
  const url = doc.url || "https://example.com";

  switch (format) {
    case "APA":
      return `${author} (${year}). ${title}. *${journal}*, *${volume}*(${issue}), ${pages}. https://doi.org/${doi}`;

    case "IEEE":
      return `[1] ${author}, "${title}," *${journal}*, vol. ${volume}, no. ${issue}, pp. ${pages}, ${year}.`;

    case "MLA":
      return `${author}. "${title}." *${journal}*, vol. ${volume}, no. ${issue}, ${year}, pp. ${pages}.`;

    case "Chicago":
      return `${author}. "${title}." *${journal}* ${volume}, no. ${issue} (${year}): ${pages}.`;

    case "Harvard":
      return `${author} (${year}) '${title}', *${journal}*, ${volume}(${issue}), pp. ${pages}.`;

    default:
      return `${author} (${year}). ${title}.`;
  }
}

function formatAuthors(
  authors: string,
  format: Citation["format"]
): string {
  const authorList = authors
    .split(/[,;]|\sand\s|\s&\s/)
    .map((a) => a.trim())
    .filter((a) => a.length > 0);

  if (authorList.length === 0) return "Unknown Author";

  switch (format) {
    case "APA": {
      const formatted = authorList.map((a) => {
        const parts = a.split(/\s+/);
        const last = parts[0] || "Unknown";
        const initials = parts
          .slice(1)
          .map((p) => `${p[0]}.`)
          .join(" ");
        return `${last}, ${initials}`.trim();
      });
      if (formatted.length === 1) return formatted[0];
      if (formatted.length === 2) return formatted.join(", & ");
      return (
        formatted.slice(0, -1).join(", ") + ", & " + formatted[formatted.length - 1]
      );
    }

    case "IEEE": {
      return authorList
        .map((a) => {
          const parts = a.split(/\s+/);
          const last = parts[0] || "Unknown";
          const initials = parts
            .slice(1)
            .map((p) => `${p[0]}.`)
            .join(" ");
          return `${initials} ${last}`.trim();
        })
        .join(", ");
    }

    case "MLA": {
      if (authorList.length === 1) {
        const parts = authorList[0].split(/\s+/);
        const last = parts[parts.length - 1];
        const first = parts.slice(0, -1).join(" ");
        return `${last}, ${first}`;
      }
      if (authorList.length === 2) {
        const a1 = authorList[0].split(/\s+/);
        const a2 = authorList[1].split(/\s+/);
        return `${a1[a1.length - 1]}, ${a1.slice(0, -1).join(" ")}, and ${a2[0]} ${a2[a2.length - 1]}`;
      }
      const first = authorList[0].split(/\s+/);
      return `${first[first.length - 1]}, ${first[0]}, et al.`;
    }

    case "Chicago": {
      const formatted = authorList.map((a, i) => {
        const parts = a.split(/\s+/);
        const last = parts[parts.length - 1];
        const first = parts.slice(0, -1).join(" ");
        if (i === 0) return `${last}, ${first}`;
        return `${first} ${last}`;
      });
      if (formatted.length === 1) return formatted[0];
      if (formatted.length === 2) return formatted.join(", and ");
      return (
        formatted.slice(0, -1).join(", ") + ", and " + formatted[formatted.length - 1]
      );
    }

    case "Harvard": {
      return authorList
        .map((a) => {
          const parts = a.split(/\s+/);
          const last = parts[parts.length - 1] || "Unknown";
          const initials = parts
            .slice(0, -1)
            .map((p) => `${p[0]}.`)
            .join("");
          return `${last}, ${initials}`.trim();
        })
        .join(", ");
    }
  }
}

export function generateReferences(
  docs: DocumentForCitation[],
  format: Citation["format"]
): string {
  const header = "## References\n\n";
  const items = docs.map((doc, idx) => {
    const citation = generateCitation(doc, format);
    return `${idx + 1}. ${citation}`;
  });
  return header + items.join("\n\n");
}

export function generateInTextCitation(
  authors: string,
  year: number,
  format: Citation["format"]
): string {
  const firstAuthor = authors.split(/[,;]|\sand\s/)[0]?.trim() || "Unknown";
  const lastName = firstAuthor.split(/\s+/).pop() || "Unknown";

  switch (format) {
    case "APA":
      return `(${lastName}, ${year})`;
    case "IEEE":
      return `[${lastName}${year}]`;
    case "MLA":
      return `(${lastName})`;
    case "Chicago":
      return `(${lastName} ${year})`;
    case "Harvard":
      return `(${lastName}, ${year})`;
  }
}
