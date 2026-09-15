import React, { useRef, useEffect, useState, useLayoutEffect } from 'react';
import { useChat } from '../../context/ChatContext';
import { useSocket } from '../../context/SocketContext';
import { MessageItem } from './MessageItem';
import { formatDateDivider } from '../../utils/date';
import { ArrowDown, Loader2 } from 'lucide-react';

export const MessageList = ({
  messages = [],
  onImageClick,
  searchHighlightId = null
}) => {
  const {
    activeConversation,
    loadMoreMessages,
    hasMore,
    loadingMessages
  } = useChat();
  const { typingMap } = useSocket();

  const scrollRef = useRef(null);
  const isAtBottomRef = useRef(true);
  const previousScrollHeightRef = useRef(0);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [highlightedId, setHighlightedId] = useState(null);

  // Check typing state for current conversation
  const typers = activeConversation ? typingMap[activeConversation.id] || [] : [];
  const isSomeoneTyping = typers.length > 0;

  // Track scroll position to show/hide scroll-to-bottom button
  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    const distanceToBottom = scrollHeight - scrollTop - clientHeight;
    const isBottom = distanceToBottom < 80;
    isAtBottomRef.current = isBottom;
    setShowScrollBottom(!isBottom);

    // Infinite scroll up trigger
    if (scrollTop < 40 && hasMore && !loadingMessages) {
      previousScrollHeightRef.current = scrollHeight;
      loadMoreMessages();
    }
  };

  // Maintain scroll position after prepending older messages
  useLayoutEffect(() => {
    if (previousScrollHeightRef.current && scrollRef.current) {
      const { scrollHeight } = scrollRef.current;
      scrollRef.current.scrollTop = scrollHeight - previousScrollHeightRef.current;
      previousScrollHeightRef.current = 0;
    }
  }, [messages.length]);

  // Auto scroll to bottom on new message if user was already at bottom
  useEffect(() => {
    if (isAtBottomRef.current && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isSomeoneTyping]);

  // Jump to specific message element and flash highlight
  const jumpToMessage = (messageId) => {
    if (!messageId) return;
    const el = document.getElementById(`message-${messageId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedId(messageId);
      setTimeout(() => setHighlightedId(null), 2500);
    }
  };

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
      isAtBottomRef.current = true;
      setShowScrollBottom(false);
    }
  };

  // Group messages by date
  const renderMessagesWithDateDividers = () => {
    let lastDateStr = null;
    const elements = [];

    messages.forEach((msg) => {
      const dateStr = formatDateDivider(msg.createdAt);
      if (dateStr !== lastDateStr) {
        lastDateStr = dateStr;
        elements.push(
          <div key={`divider-${msg.id}`} className="flex items-center justify-center my-4 select-none">
            <span className="px-3.5 py-1 rounded-full text-[11px] font-bold bg-[#F4F8FB]/90 dark:bg-[#142436] text-slate-600 dark:text-[#7E9DB8] shadow-2xs border border-[#E2EDF3] dark:border-[#1B324B] tracking-wide">
              {dateStr}
            </span>
          </div>
        );
      }

      elements.push(
        <MessageItem
          key={msg.id}
          message={msg}
          isGroup={activeConversation?.type === 'group'}
          onImageClick={onImageClick}
          onJumpToMessage={jumpToMessage}
          isHighlighted={highlightedId === msg.id || searchHighlightId === msg.id}
        />
      );
    });

    return elements;
  };

  return (
    <div className="relative flex-1 min-h-0">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="h-full overflow-y-auto px-4 sm:px-6 py-4 flex flex-col"
      >
        {/* Infinite scroll loading spinner at top */}
        {hasMore && (
          <div className="flex justify-center py-2">
            {loadingMessages ? (
              <div className="flex items-center space-x-2 text-xs text-slate-600 dark:text-[#7E9DB8] bg-white/90 dark:bg-[#142436]/90 px-3 py-1 rounded-full border border-[#E2EDF3] dark:border-[#1B324B] shadow-xs">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-600" />
                <span>Loading older messages…</span>
              </div>
            ) : (
              <span className="text-[11px] text-slate-400 dark:text-[#7E9DB8]">Scroll up to load more</span>
            )}
          </div>
        )}

        {/* Message elements */}
        {renderMessagesWithDateDividers()}

        {/* Live Typing Indicator bubble */}
        {isSomeoneTyping && (
          <div className="flex items-center space-x-2 my-2 animate-fade-in">
            <div className="bg-white/95 dark:bg-[#142436]/95 border border-[#E2EDF3] dark:border-[#1B324B] rounded-2xl rounded-bl-xs px-3.5 py-2 shadow-xs flex items-center space-x-1.5">
              <span className="text-xs text-slate-600 dark:text-[#7E9DB8] mr-1 font-semibold">
                {typers.join(', ')} typing
              </span>
              <div className="w-1.5 h-1.5 rounded-full bg-brand-500 typing-dot animate-bounce-typing" />
              <div className="w-1.5 h-1.5 rounded-full bg-glacier-400 typing-dot animate-bounce-typing" />
              <div className="w-1.5 h-1.5 rounded-full bg-brand-300 typing-dot animate-bounce-typing" />
            </div>
          </div>
        )}
      </div>

      {/* Floating scroll to bottom button */}
      {showScrollBottom && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-4 right-6 p-2.5 rounded-full bg-white/95 dark:bg-[#142436]/95 border border-[#E2EDF3] dark:border-[#1B324B] text-[#0F2438] dark:text-[#F1F7FB] shadow-bento hover:bg-[#F4F8FB] dark:hover:bg-[#1A2E44] transition transform hover:scale-105 z-10 flex items-center justify-center cursor-pointer"
          title="Scroll to bottom"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
