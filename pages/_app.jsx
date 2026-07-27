import Head from "next/head";
import { useEffect } from "react";
import "@/styles/globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Footer from "@/components/Footer";
import LoginModal from "@/components/LoginModal";
import ChatbotModal from "@/components/ChatbotModal";
import { SITE_CONFIG } from "@/lib/config";
import { initAdBlockEngine } from "@/lib/adblockEngine";

export default function App({ Component, pageProps }) {
  useEffect(() => {
    initAdBlockEngine();
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <LoginModal />
        <ChatbotModal />
        <Head>
          <title>VIDBOX | Watch & Stream HD Movies & TV Series Online Free</title>
          <meta
            name="description"
            content="VIDBOX is an online streaming web application offering top movies, trending TV series, and provider channels."
          />
          <meta name="theme-color" content="#07070a" />
          <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
          <link rel="alternate icon" href="/favicon.svg" />

          {SITE_CONFIG?.googleAdsenseId && (
            <script
              async
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE_CONFIG.googleAdsenseId}`}
              crossOrigin="anonymous"
            />
          )}
        </Head>
        <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-200">
          <main className="flex-1">
            <Component {...pageProps} />
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}
