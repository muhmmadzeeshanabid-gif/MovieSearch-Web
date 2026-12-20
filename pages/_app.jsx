import { useRouter } from "next/router";
import ui from "@/styles/HomeCinema.module.css";
import Head from "next/head";
import { useEffect } from "react";
import "@/styles/globals.css";
import "@/styles/experience.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Footer from "@/components/Footer";
import LoginModal from "@/components/LoginModal";
import ChatbotModal from "@/components/ChatbotModal";
import MobileBottomNav from "@/components/MobileBottomNav";
import { SITE_CONFIG } from "@/lib/config";
import { initAdBlockEngine } from "@/lib/adblockEngine";

export default function App({ Component, pageProps }) {
  const route = useRouter().pathname;
  useEffect(() => {
    initAdBlockEngine();
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <LoginModal />
        <ChatbotModal />
        <Head>
          <title>Zeebox | Watch & Stream HD Movies & TV Series Online Free</title>
          <meta
            name="description"
            content="Zeebox is an online streaming web application offering top movies, trending TV series, and provider channels."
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
        <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-200 pb-16 md:pb-0">
          <main data-route={route} className="flex-1">
            <div className={route === "/" ? undefined : ui.home}><Component {...pageProps} /></div>
          </main>
          <Footer />
          <MobileBottomNav />
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}
