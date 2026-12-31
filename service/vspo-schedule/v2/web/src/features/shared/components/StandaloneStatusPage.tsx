import type React from "react";

type StandaloneStatusPageProps = {
  title: string;
  description: React.ReactNode;
  action?: React.ReactNode;
};

const styles = `
  body { margin: 0; }
  main {
    box-sizing: border-box;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    padding: 2rem;
    text-align: center;
    font-family: system-ui, sans-serif;
    line-height: 1.7;
    background: #fff;
    color: #1a1a1a;
  }
  h1, p { margin: 0; }
  h1 { font-size: 1.5rem; }
  nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 1rem; }
  a, button {
    padding: 0.6rem 1.5rem;
    border: 0;
    border-radius: 4px;
    background: #7266cf;
    color: #fff;
    font: inherit;
    text-decoration: none;
    cursor: pointer;
  }
  @media (prefers-color-scheme: dark) {
    main { background: #212121; color: #e0e0e0; }
  }
`;

/**
 * Complete HTML document for pages shown outside the locale layout. It needs no
 * script, theme or message catalog, so it paints at once and costs no rendering.
 */
export const StandaloneStatusPage: React.FC<StandaloneStatusPageProps> = ({
  title,
  description,
  action,
}) => (
  <html lang="ja">
    <body>
      <style>{styles}</style>
      <main>
        <h1>{title}</h1>
        <p>{description}</p>
        <nav>
          {action}
          <a href="/schedule/all">トップへ戻る</a>
        </nav>
      </main>
    </body>
  </html>
);
