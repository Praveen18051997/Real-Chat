import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { useChat } from '../../context/ChatContext';
import { useSocket } from '../../context/SocketContext';
import { formatFileSize } from '../../utils/helpers';
import {
  Send,
  Paperclip,
  Smile,
  X,
  Image,
  FileText,
  CornerDownRight,
  Loader2,
  Mic,
  Trash2
} from 'lucide-react';

const EMOJI_LIST = [
  '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇',
  '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚',
  '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩',
  '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '😣', '😖',
  '👍', '👎', '👌', '✌️', '🤞', '🤟', '🤘', '🤙', '👏', '🙌',
  '🔥', '✨', '🎉', '🚀', '💯', '❤️', '🧡', '💛', '💚', '💙'
];

export const MessageInput = ({ draftText = null, onDraftConsumed = null }) => {
  const { activeConversation, sendMessage, replyingTo, setReplyingTo, addToast } = useChat();
  const { startTyping, stopTyping } = useSocket();

  const [content, setContent] = useState('');
  const [aiThinking, setAiThinking] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);

  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerIntervalRef = useRef(null);
  const streamRef = useRef(null);

  // Clean up recording on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const startVoiceRecording = async () => {
    if (uploading || isRecording) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/ogg';

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.start(100);
      setIsRecording(true);
      setRecordingDuration(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordingDuration((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.warn('Microphone error:', err);
      addToast({
        type: 'error',
        title: 'Microphone Access Required',
        description: 'Please allow microphone access in your browser to record voice messages.'
      });
    }
  };

  const stopAndSendVoiceRecording = async () => {
    if (!mediaRecorderRef.current || !isRecording) return;
    const mediaRecorder = mediaRecorderRef.current;

    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    mediaRecorder.onstop = async () => {
      try {
        setUploading(true);
        setUploadProgress(20);

        const mimeType = mediaRecorder.mimeType || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        const file = new File([audioBlob], `voice-note-${Date.now()}.webm`, { type: mimeType });

        const formData = new FormData();
        formData.append('file', file);

        const res = await axios.post('/api/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (progressEvent) => {
            const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percent);
          }
        });

        const uploadedAudio = {
          ...res.data.file,
          isAudio: true
        };

        sendMessage({
          content: '',
          type: 'voice',
          attachments: [uploadedAudio]
        });

        setUploadProgress(100);
      } catch (err) {
        addToast({
          type: 'error',
          title: 'Failed to send voice message',
          description: err.response?.data?.error || err.message
        });
      } finally {
        setUploading(false);
        setUploadProgress(0);
        setIsRecording(false);
        setRecordingDuration(0);
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
      }
    };

    mediaRecorder.stop();
  };

  const cancelVoiceRecording = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    audioChunksRef.current = [];
    setIsRecording(false);
    setRecordingDuration(0);
  };

  // Auto-focus input when conversation changes
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [activeConversation?.id]);

  // Populate composer when an AI smart-reply chip is inserted
  useEffect(() => {
    if (typeof draftText === 'string' && draftText.length > 0) {
      setContent(draftText);
      if (onDraftConsumed) onDraftConsumed();
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
      }
    }
  }, [draftText, onDraftConsumed]);

  // Adjust textarea height dynamically
  const handleInputChange = (e) => {
    setContent(e.target.value);

    // Auto grow
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }

    // Broadcast typing event
    if (activeConversation) {
      startTyping(activeConversation.id);

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = setTimeout(() => {
        stopTyping(activeConversation.id);
      }, 1500);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Upload file handler with real progress tracking
  const handleFileUpload = async (files) => {
    if (!files || files.length === 0) return;
    const file = files[0];

    // Check size limit: 25 MB
    if (file.size > 25 * 1024 * 1024) {
      addToast({ type: 'error', title: 'File too large', description: 'Maximum file size is 25 MB' });
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(10);

      const formData = new FormData();
      formData.append('file', file);

      const res = await axios.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percent);
        }
      });

      const uploadedFile = res.data.file;
      setAttachments((prev) => [...prev, uploadedFile]);
      setUploadProgress(100);
    } catch (err) {
      addToast({ type: 'error', title: 'Upload failed', description: err.response?.data?.error || err.message });
    } finally {
      setTimeout(() => {
        setUploading(false);
        setUploadProgress(0);
      }, 400);
    }
  };

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleInsertEmoji = (emoji) => {
    setContent((prev) => prev + emoji);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleSend = () => {
    if (!content.trim() && attachments.length === 0) return;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    if (activeConversation) {
      stopTyping(activeConversation.id);
    }

    const trimmed = content.trim();
    const messageType = attachments.length > 0
      ? attachments[0].isImage || attachments[0].type?.startsWith('image/')
        ? 'image'
        : 'file'
      : 'text';

    sendMessage({
      content: trimmed,
      type: messageType,
      attachments
    });

    // Trigger E-Talk AI tool-calling assistant when message starts with @ai
    if (activeConversation && /^@ai\b/i.test(trimmed)) {
      const aiPrompt = trimmed.replace(/^@ai\b/i, '').trim();
      if (aiPrompt && !aiThinking) {
        setAiThinking(true);
        axios
          .post('/api/ai/ask', {
            conversationId: activeConversation.id,
            prompt: aiPrompt,
            postToChat: true
          })
          .catch((err) => {
            addToast({
              type: 'error',
              title: 'E-Talk AI unavailable',
              description: err.response?.data?.error || err.message
            });
          })
          .finally(() => setAiThinking(false));
      }
    }

    setContent('');
    setAttachments([]);
    setShowEmojiPicker(false);

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  return (
    <div className="px-3 sm:px-6 pb-3 pt-1 bg-transparent select-none">
      {/* Floating Island Card Container */}
      <div className="input-dock glass-island bg-white/95 dark:bg-[#0F1D2C]/95 border border-[#E2EDF3] dark:border-[#1B324B] rounded-2xl p-2 shadow-island dark:shadow-island-dark transition-all">
        {/* Quoted Reply Preview Bar */}
        {replyingTo && (
          <div className="flex items-center justify-between bg-brand-50/90 dark:bg-[#142436] border border-brand-200/80 dark:border-brand-900/60 rounded-xl p-2.5 mb-2 text-xs animate-slide-up">
            <div className="flex items-center space-x-2 min-w-0">
              <CornerDownRight className="w-4 h-4 text-brand-600 dark:text-brand-400 flex-shrink-0" />
              <div className="min-w-0">
                <span className="font-bold text-brand-800 dark:text-brand-300">
                  Replying to {replyingTo.sender?.name || 'User'}
                </span>
                <p className="text-slate-700 dark:text-slate-300 truncate">
                  {replyingTo.content || 'Attachment'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setReplyingTo(null)}
              className="p-1 text-slate-400 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Uploading progress bar */}
        {uploading && (
          <div className="mb-2 p-2 bg-slate-50 dark:bg-[#142436] border border-slate-200 dark:border-[#1B324B] rounded-xl">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="flex items-center space-x-1 text-brand-600 dark:text-brand-400 font-semibold">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Uploading attachment…</span>
              </span>
              <span className="font-bold text-slate-800 dark:text-slate-100">{uploadProgress}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-200 dark:bg-[#0F1D2C] rounded-full overflow-hidden">
              <div
                className="h-full nordic-gradient-h transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Attached files previews */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2 p-1">
            {attachments.map((file, idx) => (
              <div
                key={idx}
                className="flex items-center space-x-2 bg-slate-100/90 dark:bg-[#142436] border border-slate-200 dark:border-[#1B324B] rounded-xl px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 shadow-2xs"
              >
                {file.isImage || file.type?.startsWith('image/') ? (
                  <Image className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                ) : (
                  <FileText className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                )}
                <span className="max-w-[140px] truncate font-medium">{file.name}</span>
                <span className="text-[10px] text-slate-400">({formatFileSize(file.size)})</span>
                <button
                  onClick={() => removeAttachment(idx)}
                  className="text-slate-400 hover:text-rose-500 transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Main Input Row or Voice Recording Mode */}
        {isRecording ? (
          <div className="flex items-center justify-between p-1.5 animate-fade-in bg-rose-50/70 dark:bg-rose-950/30 rounded-xl border border-rose-200/60 dark:border-rose-900/40">
            <div className="flex items-center space-x-3 pl-2">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                <span className="text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  REC
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                {formatTimer(recordingDuration)}
              </span>
              {/* Equalizer animation wave */}
              <div className="flex items-center space-x-0.5">
                {[40, 80, 50, 100, 60, 30, 90, 45].map((h, idx) => (
                  <div
                    key={idx}
                    style={{ height: `${h * 0.16}px` }}
                    className="w-1 bg-rose-500 rounded-full animate-pulse"
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center space-x-1.5">
              <button
                type="button"
                onClick={cancelVoiceRecording}
                title="Cancel recording"
                className="flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-100/50 dark:text-slate-300 dark:hover:text-rose-400 dark:hover:bg-rose-900/30 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={stopAndSendVoiceRecording}
                title="Send voice note"
                className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-md transition cursor-pointer active:scale-95"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Voice</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-end space-x-1.5">
            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              onChange={(e) => handleFileUpload(e.target.files)}
              className="hidden"
            />

            {/* Attachment button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Attach file or photo"
              className="p-2 text-slate-400 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400 hover:bg-slate-200/60 dark:hover:bg-[#1A2E44] rounded-xl transition flex-shrink-0 cursor-pointer"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            {/* Emoji picker button & popup */}
            <div className="relative flex-shrink-0">
              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                title="Emoji picker"
                className="p-2 text-slate-400 hover:text-glacier-500 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:text-glacier-400 dark:hover:bg-[#1A2E44] rounded-xl transition cursor-pointer"
              >
                <Smile className="w-4 h-4" />
              </button>

              {showEmojiPicker && (
                <div className="absolute bottom-12 left-0 w-64 bg-white dark:bg-[#0F1D2C] border border-slate-200 dark:border-[#1B324B] rounded-2xl shadow-bento-dark p-3 z-30 animate-slide-up">
                  <div className="flex items-center justify-between mb-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                    <span>Emojis</span>
                    <button
                      onClick={() => setShowEmojiPicker(false)}
                      className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5 max-h-48 overflow-y-auto">
                    {EMOJI_LIST.map((emoji, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleInsertEmoji(emoji)}
                        className="p-1 hover:bg-slate-100 dark:hover:bg-[#1A2E44] rounded-lg text-lg transition text-center cursor-pointer"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Textarea */}
            <textarea
              ref={textareaRef}
              rows={1}
              value={content}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Type a message or @ai <question>… (Shift+Enter for newline)"
              className="flex-1 bg-transparent border-0 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-400 focus:ring-0 focus:outline-none resize-none py-2 px-1 max-h-32"
            />

            {/* Voice Recording Button */}
            <button
              type="button"
              onClick={startVoiceRecording}
              title="Record voice message"
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-brand-50 text-slate-600 hover:text-brand-600 dark:bg-[#142436] dark:hover:bg-[#1A2E44] dark:text-slate-400 dark:hover:text-brand-400 hover:scale-105 active:scale-95 transition shadow-xs flex-shrink-0 cursor-pointer"
            >
              <Mic className="w-4 h-4" />
            </button>

            {/* Send Button */}
            <button
              type="button"
              onClick={handleSend}
              disabled={!content.trim() && attachments.length === 0}
              title="Send message"
              className="p-2.5 rounded-xl nordic-gradient-btn active:scale-95 text-white transition disabled:opacity-30 disabled:pointer-events-none shadow-teal flex-shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
