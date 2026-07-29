import { useState, useRef } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  Settings as SettingsIcon,
  LogIn,
  LogOut,
  Database,
  Download,
  Upload,
  Copy,
  Check,
  FileCode,
  ArrowLeft,
  User,
  Sparkles
} from "lucide-react";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/contexts/AuthContext";
import { getFavorites } from "@/lib/favorites";

export default function SettingsPage() {
  const router = useRouter();
  const { user, isReady, openLogin, logout } = useAuth();

  const [exportJson, setExportJson] = useState("");
  const [importJsonText, setImportJsonText] = useState("");
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const fileInputRef = useRef(null);

  // Handle Export Copy
  const handleExportCopy = () => {
    const favorites = getFavorites();
    const formatted = JSON.stringify(favorites, null, 2);
    setExportJson(formatted);
    
    if (navigator.clipboard) {
      navigator.clipboard.writeText(formatted).then(() => {
        setCopied(true);
        setStatusMessage({ type: "success", text: "Watchlist JSON copied to clipboard!" });
        setTimeout(() => setCopied(false), 3000);
      });
    }
  };

  // Handle Export Download
  const handleExportDownload = () => {
    const favorites = getFavorites();
    const formatted = JSON.stringify(favorites, null, 2);
    setExportJson(formatted);

    const blob = new Blob([formatted], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `watchlist-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setStatusMessage({ type: "success", text: "Watchlist backup file downloaded successfully!" });
  };

  // Handle JSON File Upload
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target.result;
        JSON.parse(text);
        setImportJsonText(text);
        setStatusMessage({ type: "success", text: "File loaded into import box. Click 'Import Watchlist' to save." });
      } catch (err) {
        setStatusMessage({ type: "error", text: "Invalid JSON file uploaded." });
      }
    };
    reader.readAsText(file);
  };

  // Handle Watchlist Import
  const handleImportWatchlist = () => {
    if (!importJsonText.trim()) {
      setStatusMessage({ type: "error", text: "Please paste or upload JSON code first." });
      return;
    }

    try {
      let parsed = JSON.parse(importJsonText);
      let itemsToImport = [];

      if (Array.isArray(parsed)) {
        itemsToImport = parsed;
      } else if (parsed && Array.isArray(parsed.favorites)) {
        itemsToImport = parsed.favorites;
      } else if (parsed && Array.isArray(parsed.watchlist)) {
        itemsToImport = parsed.watchlist;
      }

      if (!itemsToImport.length) {
        setStatusMessage({ type: "error", text: "No valid array of IDs found in JSON." });
        return;
      }

      const existing = getFavorites();
      const existingSet = new Set(existing);
      let addedCount = 0;

      itemsToImport.forEach((id) => {
        if (!existingSet.has(id)) {
          existingSet.add(id);
          addedCount++;
        }
      });

      const updatedList = Array.from(existingSet);
      window.localStorage.setItem("movie_favorites", JSON.stringify(updatedList));

      setStatusMessage({
        type: "success",
        text: `Success! Imported ${addedCount} new watchlist items (total ${updatedList.length}).`
      });
      setImportJsonText("");
    } catch (err) {
      setStatusMessage({ type: "error", text: "Failed to parse JSON. Please check formatting." });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      <Head>
        <title>Settings - Zeebox Streaming</title>
      </Head>

      {/* Top Main Navigation Bar */}
      <Navbar />

      <main className="max-w-xl mx-auto px-4 py-6 space-y-6 pb-24">
        
        {/* Back Link & Page Title Header */}
        <div className="flex items-center gap-3 pt-2 pb-1">
          <Link
            href="/"
            className="p-2 rounded-2xl bg-muted hover:bg-accent text-foreground transition-colors shrink-0"
            title="Go Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-card border border-border flex items-center justify-center shadow-sm shrink-0">
              <SettingsIcon className="w-5 h-5 text-yellow-500" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-foreground">Settings</h1>
              <p className="text-xs text-muted-foreground">
                Backup and restore your account watchlist anytime
              </p>
            </div>
          </div>
        </div>

        {/* Global Status Banner Alert */}
        {statusMessage && (
          <div
            className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center justify-between transition-all ${
              statusMessage.type === "success"
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                : "bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20"
            }`}
          >
            <span>{statusMessage.text}</span>
            <button
              onClick={() => setStatusMessage(null)}
              className="text-xs font-bold hover:underline opacity-80"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Card 1: Account Login Status */}
        <div className="rounded-3xl border border-border bg-card p-5 space-y-4 shadow-sm">
          {!user ? (
            <>
              <div>
                <h2 className="text-sm font-bold text-foreground">Login required</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Watchlist backup works with your logged-in account data.
                </p>
              </div>
              <button
                type="button"
                onClick={openLogin}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-black text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-black font-extrabold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
              >
                <LogIn className="w-4 h-4 stroke-[2.5]" />
                <span>Login</span>
              </button>
            </>
          ) : (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-yellow-500 text-black font-black text-xs flex items-center justify-center border border-yellow-400">
                  {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                </div>
                <div>
                  <h2 className="text-xs font-bold text-foreground">{user.name || "Logged In Account"}</h2>
                  <p className="text-[11px] text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                className="py-1.5 px-3 rounded-xl bg-muted hover:bg-red-500/10 hover:text-red-500 border border-border text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>

        {/* Card 2: Data Export & Import Section Container */}
        <div className="rounded-3xl border border-border bg-card p-5 space-y-5 shadow-sm">
          
          {/* Data Section Title Header */}
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-yellow-500" />
              <h2 className="text-sm font-bold text-foreground">Data</h2>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Export or import only your watchlist data. Importing skips items already saved in your current account.
            </p>
          </div>

          {/* Sub-card 1: Export Watchlist */}
          <div className="rounded-2xl border border-border bg-muted/40 p-4 space-y-3 shadow-xs">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-foreground font-bold text-xs">
                <Download className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Export Watchlist</span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Copy the JSON code or download the latest watchlist backup file.
              </p>
            </div>

            {/* Action Buttons Row */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleExportCopy}
                className="py-2 px-3 rounded-xl border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied!" : "Copy"}</span>
              </button>

              <button
                type="button"
                onClick={handleExportDownload}
                className="py-2 px-3 rounded-xl border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>

            {/* Code / Output Box */}
            <div className="relative">
              <textarea
                readOnly
                rows={3}
                value={exportJson}
                placeholder="Copied or downloaded watchlist JSON will appear here."
                className="w-full rounded-xl bg-background border border-border p-3 text-[11px] font-mono text-muted-foreground placeholder:text-muted-foreground focus:outline-none resize-none"
              />
            </div>
          </div>

          {/* Sub-card 2: Import Watchlist */}
          <div className="rounded-2xl border border-border bg-muted/40 p-4 space-y-3 shadow-xs">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-foreground font-bold text-xs">
                <Upload className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Import Watchlist</span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Paste your JSON code or upload the exported JSON file, then import.
              </p>
            </div>

            {/* Textarea Input Box */}
            <textarea
              rows={4}
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
              placeholder="Paste exported watchlist JSON here."
              className="w-full rounded-xl bg-background border border-border p-3 text-[11px] font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-yellow-500 resize-none"
            />

            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".json,application/json"
              className="hidden"
            />

            {/* Action Buttons */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2 px-3 rounded-xl border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload JSON</span>
              </button>

              <button
                type="button"
                onClick={handleImportWatchlist}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-900 text-white dark:bg-zinc-200 dark:hover:bg-white dark:text-black font-extrabold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>Import Watchlist</span>
              </button>
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}
