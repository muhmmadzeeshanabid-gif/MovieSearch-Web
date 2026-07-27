import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en" data-theme="dark" className="dark" style={{ backgroundColor: "#07070a", color: "#f2f2f2" }}>
      <Head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = localStorage.getItem('movie_theme');
                  var theme = stored === 'light' ? 'light' : 'dark';
                  document.documentElement.dataset.theme = theme;
                  if (theme === 'dark') {
                    document.documentElement.classList.add('dark');
                    document.documentElement.style.backgroundColor = '#07070a';
                  } else {
                    document.documentElement.classList.remove('dark');
                    document.documentElement.style.backgroundColor = '#ffffff';
                  }
                } catch (e) {
                  document.documentElement.dataset.theme = 'dark';
                  document.documentElement.classList.add('dark');
                  document.documentElement.style.backgroundColor = '#07070a';
                }
              })();
            `,
          }}
        />
      </Head>
      <body className="bg-[#07070a] text-[#f2f2f2] antialiased" style={{ backgroundColor: "#07070a" }}>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
