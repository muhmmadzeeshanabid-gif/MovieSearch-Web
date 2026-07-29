import React, { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  RotateCcw,
  RotateCw,
  Settings,
  Server,
  AlertCircle
} from "lucide-react";

export default function CustomNativePlayer({
  src,
  poster,
  title,
  onNextEpisode,
  onPrevEpisode,
  hasNext,
  hasPrev
}) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isHlsSupported, setIsHlsSupported] = useState(false);
  const [isEmbedIframe, setIsEmbedIframe] = useState(false);
  const controlsTimeoutRef = useRef(null);

  const isHlsUrl = (url) => typeof url === "string" && (url.includes(".m3u8") || url.includes("hls"));
  const isDirectVideoUrl = (url) => typeof url === "string" && (url.endsWith(".mp4") || url.endsWith(".webm") || url.endsWith(".ogg"));

  useEffect(() => {
    if (!src) return;

    // Check if the URL is an embed page or a direct video/HLS stream
    if (!isHlsUrl(src) && !isDirectVideoUrl(src)) {
      setIsEmbedIframe(true);
      return;
    }

    setIsEmbedIframe(false);

    const video = videoRef.current;
    if (!video) return;

    let hlsInstance = null;

    if (isHlsUrl(src)) {
      if (Hls.isSupported()) {
        setIsHlsSupported(true);
        hlsInstance = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
        });
        hlsInstance.loadSource(src);
        hlsInstance.attachMedia(video);
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        // Native Safari HLS Support
        video.src = src;
      }
    } else {
      video.src = src;
    }

    return () => {
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    };
  }, [src]);

  // Video Event Handlers
  const handlePlayPause = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(() => {});
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      setDuration(videoRef.current.duration || 0);
    }
  };

  const handleSeek = (e) => {
    const time = Number(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleVolumeChange = (e) => {
    const val = Number(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      setIsMuted(val === 0);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    videoRef.current.muted = newMuted;
  };

  const skipTime = (seconds) => {
    if (videoRef.current) {
      videoRef.current.currentTime += seconds;
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const formatTime = (time) => {
    if (isNaN(time)) return "00:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes < 10 ? "0" : ""}${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  // Hide controls on inactivity
  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3500);
  };

  if (isEmbedIframe) {
    return (
      <div className="relative aspect-video w-full overflow-hidden bg-black rounded-xl">
        <iframe
          src={src}
          title={title || "Video Stream"}
          className="absolute inset-0 h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      className="relative aspect-video w-full overflow-hidden bg-black rounded-2xl group select-none shadow-2xl border border-white/10"
    >
      <video
        ref={videoRef}
        poster={poster}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={handleTimeUpdate}
        onClick={handlePlayPause}
        className="h-full w-full object-contain cursor-pointer"
        playsInline
      />

      {/* Center Big Play Button overlay if paused */}
      {!isPlaying && (
        <div
          onClick={handlePlayPause}
          className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[2px] cursor-pointer transition-opacity z-20"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-yellow-500/90 text-black shadow-2xl hover:scale-110 transition-transform">
            <Play className="h-8 w-8 fill-black translate-x-0.5" />
          </div>
        </div>
      )}

      {/* Video Overlay Controls Bar */}
      <div
        className={`absolute inset-x-0 bottom-0 z-30 flex flex-col justify-end bg-gradient-to-t from-black/95 via-black/60 to-transparent p-3 sm:p-5 transition-opacity duration-300 ${
          showControls || !isPlaying ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Seek / Progress Slider Bar */}
        <div className="mb-3 flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1.5 accent-yellow-500 bg-white/20 rounded-lg cursor-pointer hover:h-2 transition-all"
          />
        </div>

        {/* Action Buttons Row */}
        <div className="flex items-center justify-between gap-3 text-white text-xs font-extrabold">
          {/* Left Side: Play, Skip 10s, Volume, Time */}
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={handlePlayPause}
              className="p-2 rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-white" />}
            </button>

            {/* Skip 10s Rewind / Forward */}
            <button
              type="button"
              onClick={() => skipTime(-10)}
              className="p-1.5 rounded-full hover:bg-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer"
              title="-10 Seconds"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => skipTime(10)}
              className="p-1.5 rounded-full hover:bg-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer"
              title="+10 Seconds"
            >
              <RotateCw className="h-4 w-4" />
            </button>

            {/* Volume Control */}
            <div className="flex items-center gap-2 group/vol">
              <button type="button" onClick={toggleMute} className="p-1 hover:text-yellow-400">
                {isMuted || volume === 0 ? <VolumeX className="h-4 w-4 text-red-400" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-14 sm:w-20 h-1 accent-yellow-400 bg-white/30 rounded-lg cursor-pointer hidden sm:block"
              />
            </div>

            {/* Time Indicator */}
            <span className="font-mono text-[11px] text-zinc-300">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          {/* Right Side: Fullscreen & Settings */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-2 rounded-full hover:bg-white/10 text-zinc-200 hover:text-yellow-400 transition-colors cursor-pointer"
            >
              {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
