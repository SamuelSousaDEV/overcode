export default function SectionHead({ n, file, label }: { n: string; file: string; label: string }) {
  return (
    <div className="shead mono wrap" aria-hidden>
      <span className="shead-n">{n}</span>
      <span className="shead-file">src/{file}</span>
      <span className="shead-rule" />
      <span className="shead-label">{label}</span>
    </div>
  );
}
