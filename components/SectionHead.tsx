// Aba em trapézio que "sobe" da seção para a anterior, como a aba de um arquivo,
// seguida da linha de cabeçalho com o caminho do arquivo.
export function Notch({ n, file }: { n: string; file: string }) {
  return (
    <div className="snotch mono" aria-hidden>
      <span className="snotch-n">{n}</span>
      <span className="snotch-dot" />
      <span>{file}</span>
    </div>
  );
}

export default function SectionHead({ n, file, label }: { n: string; file: string; label: string }) {
  return (
    <>
      <Notch n={n} file={file} />
      <div className="shead mono wrap" aria-hidden>
        <span className="shead-n">{n}</span>
        <span className="shead-file">src/{file}</span>
        <span className="shead-rule" />
        <span className="shead-label">{label}</span>
      </div>
    </>
  );
}
