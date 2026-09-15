import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';

export const VoicePlayer = ({ audioUrl, isMe }) => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
    };
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
    };
  }, [audioUrl]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch((e) => console.warn('Playback error:', e));
    }
  };

  const handleSeek = (e) => {
    if (!audioRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percent = Math.max(0, Math.min(1, clickX / rect.width));
    const newTime = percent * duration;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const togglePlaybackRate = () => {
    if (!audioRef.current) return;
    const rates = [1, 1.5, 2];
    const nextRate = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
    audioRef.current.playbackRate = nextRate;
    setPlaybackRate(nextRate);
  };

  const formatTime = (secs) => {
    if (!secs || isNaN(secs) || !isFinite(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  // Curated visual waveform heights
  const barHeights = [28, 55, 40, 75, 50, 90, 65, 38, 85, 58, 72, 44, 92, 60, 38, 68, 52, 34];

  return (
    <div
      className={`flex items-center space-x-3 p-2.5 my-1 rounded-2xl select-none min-w-[230px] sm:min-w-[270px] ${
        isMe
          ? 'bg-white/15 text-white shadow-xs'
          : 'bg-slate-100/90 dark:bg-[#142436] text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-[#1B324B]'
      }`}
    >
      <audio ref={audioRef} src={audioUrl} preload="metadata" />

      {/* Play/Pause Button */}
      <button
        type="button"
        onClick={togglePlay}
        title={isPlaying ? 'Pause voice message' : 'Play voice message'}
        className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-transform active:scale-95 shadow-md cursor-pointer ${
          isMe
            ? 'bg-white text-brand-600 hover:bg-slate-100'
            : 'nordic-gradient text-white hover:opacity-95 shadow-teal'
        }`}
      >
        {isPlaying ? (
          <Pause className="w-4 h-4 fill-current" />
        ) : (
          <Play className="w-4 h-4 fill-current ml-0.5" />
        )}
      </button>

      {/* Waveform Scrubber */}
      <div className="flex-1 flex flex-col justify-center min-w-0">
        <div
          onClick={handleSeek}
          className="h-6 flex items-center space-x-0.5 cursor-pointer group py-1"
          title="Click to seek"
        >
          {barHeights.map((h, i) => {
            const barPercent = (i / barHeights.length) * 100;
            const isFilled = barPercent <= progressPercent;
            return (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className={`w-1 rounded-full transition-all duration-75 ${
                  isFilled
                    ? isMe
                      ? 'bg-white shadow-xs'
                      : 'bg-brand-500 shadow-xs'
                    : isMe
                    ? 'bg-white/40'
                    : 'bg-slate-300 dark:bg-slate-600'
                }`}
              />
            );
          })}
        </div>

        {/* Timers & Speed Selector */}
        <div className="flex items-center justify-between text-[10px] font-semibold opacity-85 mt-0.5">
          <span>{formatTime(currentTime)}</span>
          <button
            type="button"
            onClick={togglePlaybackRate}
            title="Adjust playback speed"
            className={`px-1.5 py-0.2 rounded text-[9px] font-extrabold hover:opacity-100 transition cursor-pointer ${
              isMe ? 'bg-white/20' : 'bg-slate-200/80 dark:bg-[#1B324B]'
            }`}
          >
            {playbackRate}x
          </button>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  );
};
