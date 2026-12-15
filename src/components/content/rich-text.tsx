/**
 * Rendu sûr du contenu des pages (aucun HTML interprété) :
 * paragraphes séparés par une ligne vide, « ## » pour un intertitre, « - » pour une liste.
 */
export function RichText({ content }: { content: string }) {
  const blocks = content.replace(/\r\n/g, "\n").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="prose-ta">
      {blocks.map((block, i) => {
        if (block.startsWith("## ")) return <h2 key={i}>{block.slice(3)}</h2>;
        const lines = block.split("\n");
        if (lines.every((l) => /^[-•] /.test(l))) {
          return (
            <ul key={i} className="mb-4 list-disc space-y-1 pl-6">
              {lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}
            </ul>
          );
        }
        return (
          <p key={i}>
            {lines.map((l, j) => (
              <span key={j}>{j > 0 && <br />}{l}</span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
