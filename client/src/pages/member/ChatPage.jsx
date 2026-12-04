import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { chatApi } from '../../api/chatApi.js';
import Loader from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import toast from 'react-hot-toast';
import {
  MessageSquare,
  Send,
  User as UserIcon,
  Sparkles,
  Lock,
} from 'lucide-react';

const ChatPage = () => {
  const { user } = useAuth();
  const [swaps, setSwaps] = useState([]);
  const [selectedSwap, setSelectedSwap] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef(null);

  // Load chat threads (accepted, completed, and cancelled with prior messages)
  useEffect(() => {
    const loadSwaps = async () => {
      try {
        setLoading(true);
        const res = await chatApi.getThreads();
        const threads = res.data || [];
        setSwaps(threads);

        if (threads.length > 0) {
          setSelectedSwap(threads[0]);
        }
      } catch {
        toast.error('Failed to load chat conversations.');
      } finally {
        setLoading(false);
      }
    };

    loadSwaps();
  }, []);

  // Fetch messages for selected swap
  const fetchMessages = async (swapId, silent = false) => {
    if (!swapId) return;
    try {
      const res = await chatApi.getMessages(swapId);
      setMessages(res.data || []);
    } catch (err) {
      if (!silent) console.error('Error fetching chat messages:', err);
    }
  };

  // Poll for new messages every 3 seconds only when session is active (accepted)
  useEffect(() => {
    if (!selectedSwap) return;

    fetchMessages(selectedSwap._id);

    if (selectedSwap.status !== 'accepted') {
      return;
    }

    const interval = setInterval(() => {
      fetchMessages(selectedSwap._id, true);
    }, 3000);

    return () => clearInterval(interval);
  }, [selectedSwap]);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedSwap) return;

    const messageText = newMessage.trim();
    setNewMessage('');

    try {
      setSending(true);
      const res = await chatApi.sendMessage(selectedSwap._id, messageText);
      setMessages((prev) => [...prev, res.data]);
    } catch (err) {
      toast.error('Could not send message.');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24">
        <Loader size="lg" text="Loading your chat sessions..." />
      </div>
    );
  }

  if (swaps.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          icon={MessageSquare}
          title="No active chat sessions"
          description="In-app messaging unlocks once you or your classmate accepts a skill swap proposal."
          action={
            <a href="/explore" className="btn btn-primary btn-sm">
              Explore Teachable Skills
            </a>
          }
        />
      </div>
    );
  }

  const partner =
    selectedSwap?.from?._id === user?._id
      ? selectedSwap?.to
      : selectedSwap?.from;

  return (
    <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex flex-col">
      <div className="card bg-base-100 border border-base-300 shadow-sm flex-1 flex flex-col md:flex-row overflow-hidden min-h-[70vh]">
        {/* Left: Chat Sessions Sidebar */}
        <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-base-300 flex flex-col bg-base-200/50">
          <div className="p-4 border-b border-base-300">
            <h2 className="font-bold text-base-content text-base">
              Peer Swap Chats ({swaps.length})
            </h2>
            <p className="text-xs text-base-content/60">
              Only accepted exchange partners
            </p>
          </div>

          <div className="overflow-y-auto flex-1">
            {swaps.map((swap) => {
              const otherUser =
                swap.from?._id === user?._id ? swap.to : swap.from;
              const isSelected = selectedSwap?._id === swap._id;

              return (
                <button
                  key={swap._id}
                  onClick={() => setSelectedSwap(swap)}
                  className={`w-full text-left p-4 border-b border-base-200 transition-colors flex items-center gap-3 ${
                    isSelected
                      ? 'bg-base-100 border-l-4 border-l-primary shadow-sm'
                      : 'hover:bg-base-200'
                  }`}
                >
                  {otherUser?.photoURL ? (
                    <img
                      src={otherUser.photoURL}
                      alt={otherUser.name}
                      className="w-10 h-10 rounded-full object-cover border border-base-300"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-base-200 flex items-center justify-center text-base-content font-bold border border-base-300">
                      <UserIcon className="w-5 h-5 text-base-content/70" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-base-content truncate block">
                        {otherUser?.name}
                      </span>
                      <span
                        className={`badge badge-xs ${
                          swap.status === 'accepted'
                            ? 'badge-success text-success-content'
                            : swap.status === 'completed'
                            ? 'badge-primary text-primary-content'
                            : 'badge-error text-error-content'
                        }`}
                      >
                        {swap.status}
                      </span>
                    </div>
                    <span className="text-xs text-base-content/60 truncate block mt-0.5">
                      {swap.offeredSkill?.title}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Message Thread */}
        <div className="flex-1 flex flex-col bg-base-100">
          {/* Conversation Header */}
          <div className="p-4 border-b border-base-300 flex items-center justify-between bg-base-100">
            <div className="flex items-center gap-3">
              {partner?.photoURL ? (
                <img
                  src={partner.photoURL}
                  alt={partner.name}
                  className="w-10 h-10 rounded-full object-cover border border-base-300"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-base-200 flex items-center justify-center font-bold text-base-content border border-base-300">
                  <UserIcon className="w-5 h-5 text-base-content/70" />
                </div>
              )}
              <div>
                <h3 className="font-bold text-base-content text-sm sm:text-base">
                  {partner?.name}
                </h3>
                <span className="text-xs text-base-content/60 block">
                  Session: {selectedSwap?.day} ({selectedSwap?.slot?.startTime} - {selectedSwap?.slot?.endTime})
                </span>
              </div>
            </div>

            <div className="text-xs text-base-content/60 hidden sm:block">
              {selectedSwap?.status === 'accepted'
                ? 'Auto-syncing every 3s'
                : 'Read-only history'}
            </div>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 max-h-[55vh]">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-2">
                <div className="p-3 rounded-full bg-base-200 text-primary">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h4 className="font-semibold text-base-content text-sm">
                  Conversation Started
                </h4>
                <p className="text-xs text-base-content/60 max-w-sm">
                  Say hello to {partner?.name} and coordinate your meeting link or study notes!
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isMe = msg.sender?._id === user?._id;
                return (
                  <div
                    key={msg._id}
                    className={`chat ${isMe ? 'chat-end' : 'chat-start'}`}
                  >
                    <div className="chat-header text-xs text-base-content/60 mb-1">
                      {isMe ? 'You' : msg.sender?.name}
                      <time className="ml-1.5 opacity-70">
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </time>
                    </div>
                    <div
                      className={`chat-bubble text-sm ${
                        isMe
                          ? 'chat-bubble-primary text-primary-content'
                          : 'bg-base-200 text-base-content border border-base-300'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input Box or Read-Only Notice */}
          {selectedSwap?.status === 'accepted' ? (
            <form
              onSubmit={handleSendMessage}
              className="p-3 sm:p-4 border-t border-base-300 bg-base-100 flex items-center gap-2"
            >
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder={`Message ${partner?.name || 'partner'}...`}
                className="input input-bordered flex-1 bg-base-100 text-sm"
                disabled={sending}
              />
              <button
                type="submit"
                disabled={sending || !newMessage.trim()}
                className="btn btn-primary btn-md gap-1.5"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          ) : (
            <div className="p-4 border-t border-base-300 bg-base-200 flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-base-content/70">
              <Lock className="w-4 h-4 text-base-content/60 shrink-0" />
              <span>
                {selectedSwap?.status === 'completed'
                  ? 'This session is completed. Chat history is read-only.'
                  : 'This session was cancelled. Chat history is read-only.'}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
