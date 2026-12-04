import Link from "next/link";

export default function NotFound() {
  return (
    <main className="nf">
      <div className="window nf-win mono">
        <div className="window-bar">
          <span>zsh — overcode</span>
          <span className="muted">exit 404</span>
        </div>
        <div className="nf-body">
          <p>
            <span className="accent-ink">$</span> open {"<esta página>"}
          </p>
          <p className="nf-err">Error: ENOENT — página não encontrada</p>
          <p className="muted">    at Router.resolve (overcode/src/rotas.ts:404:1)</p>
          <h1 className="display nf-title">404</h1>
          <p>Esse arquivo não existe no repositório. Talvez tenha sido renomeado, ou o link veio com um erro de digitação.</p>
          <Link className="btn btn--accent" href="/">
            cd ~ <span aria-hidden>→</span> voltar ao início
          </Link>
        </div>
      </div>
    </main>
  );
}
