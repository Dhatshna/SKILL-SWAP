import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Send,
  MessageSquare,
  CalendarPlus,
  Flag,
  CheckCheck,
  Check,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import SessionModal from '../components/SessionModal';
import ReportModal from '../components/ReportModal';
import EmptyState, { LoadingSpinner } from '../components/EmptyState';
import { formatTimeAgo, getApiError } from '../utils/helpers';

const ChatPage = () => {
  const { user } = useAuth();
  const { socket, onlineUserIds } = useSocket();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPartnerId = searchParams.get('partner') || '';

  const [conversations, setConversations] = useState([]);
  const [activePartnerId, setActivePartnerId] = useState(initialPartnerId);
  const [activePartner, setActivePartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);

  const [partners, setPartners] = useState([]);
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const endRef = useRef(null);
  const typingTimerRef = useRef(null);

  const loadConversations = useCallback(async () => {
    try {
      const [convRes, partRes] = await Promise.all([
        api.get('/chat/conversations'),
        api.get('/exchanges/partners'),
      ]);
      setConversations(convRes.data.conversations);
      setPartners(partRes.data.partners);

      if (!activePartnerId && convRes.data.conversations.length > 0 && !initialPartnerId) {
        setActivePartnerId(convRes.data.conversations[0].partner._id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingConvos(false);
    }
  }, [activePartnerId, initialPartnerId]);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (initialPartnerId && initialPartnerId !== activePartnerId) {
      setActivePartnerId(initialPartnerId);
    }
  }, [initialPartnerId]);

  useEffect(() => {
    if (!activePartnerId) return;
    const loadMsgs = async () => {
      setLoadingMsgs(true);
      try {
        const { data } = await api.get(`/chat/messages/${activePartnerId}`);
        setActivePartner(data.partner);
        setMessages(data.messages);
        setPartnerTyping(false);
        setConversations((prev) =>
          prev.map((c) =>
            c.partner._id === activePartnerId ? { ...c, unreadCount: 0 } : c
          )
        );
        if (socket) {
          socket.emit('chat:read', { partnerId: activePartnerId });
        }
      } catch (err) {
        toast.error(getApiError(err));
      } finally {
        setLoadingMsgs(false);
      }
    };
    loadMsgs();
  }, [activePartnerId, socket]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, partnerTyping]);

  // Socket.IO event listeners
  useEffect(() => {
    if (!socket) return;

    const handleIncoming = (msg) => {
      const senderId = msg.sender?._id || msg.sender;
      const recipientId = msg.recipient?._id || msg.recipient;
      const partnerId = senderId === user?._id ? recipientId : senderId;

      if (partnerId === activePartnerId) {
        setMessages((prev) =>
          prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]
        );
        if (senderId === activePartnerId) {
          socket.emit('chat:read', { partnerId: activePartnerId });
        }
      }

      setConversations((prev) => {
        const exists = prev.find((c) => c.partner._id === partnerId);
        if (exists) {
          return prev
            .map((c) =>
              c.partner._id === partnerId
                ? {
                    ...c,
                    lastMessage: msg,
                    unreadCount:
                      partnerId !== activePartnerId && senderId !== user?._id
                        ? c.unreadCount + 1
                        : c.unreadCount,
                  }
                : c
            )
            .sort(
              (a, b) =>
                new Date(b.lastMessage?.createdAt || 0) -
                new Date(a.lastMessage?.createdAt || 0)
            );
        }
        return prev;
      });
    };

    const handleTyping = ({ fromUserId, isTyping }) => {
      if (fromUserId === activePartnerId) {
        setPartnerTyping(isTyping);
      }
    };

    const handleRead = ({ byUserId }) => {
      if (byUserId === activePartnerId) {
        setMessages((prev) =>
          prev.map((m) =>
            (m.sender?._id || m.sender) === user?._id && !m.readAt
              ? { ...m, readAt: new Date().toISOString() }
              : m
          )
        );
      }
    };

    socket.on('chat:message', handleIncoming);
    socket.on('chat:typing', handleTyping);
    socket.on('chat:read', handleRead);

    return () => {
      socket.off('chat:message', handleIncoming);
      socket.off('chat:typing', handleTyping);
      socket.off('chat:read', handleRead);
    };
  }, [socket, activePartnerId, user?._id]);

  const handleTypingChange = (val) => {
    setText(val);
    if (!socket || !activePartnerId) return;
    socket.emit('chat:typing', { recipientId: activePartnerId, isTyping: true });
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socket.emit('chat:typing', { recipientId: activePartnerId, isTyping: false });
    }, 1200);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const content = text.trim();
    if (!content || !activePartnerId) return;
    setText('');

    if (socket && socket.connected) {
      socket.emit('chat:typing', { recipientId: activePartnerId, isTyping: false });
      socket.emit('chat:send', { recipientId: activePartnerId, content }, (res) => {
        if (!res?.ok) {
          toast.error(res?.error || 'Could not send message.');
        }
      });
    } else {
      // REST fallback if socket is reconnecting
      try {
        const { data } = await api.post('/chat/messages', {
          recipientId: activePartnerId,
          content,
        });
        setMessages((prev) => [...prev, data.message]);
      } catch (err) {
        toast.error(getApiError(err));
      }
    }
  };

  const selectConversation = (pid) => {
    setActivePartnerId(pid);
    setSearchParams({ partner: pid });
  };

  if (loadingConvos) return <LoadingSpinner label="Loading conversations..." />;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">Messages</h1>
        <p className="mt-1 text-sm text-stone-500">
          Real-time chat with your skill swap partners powered by Socket.IO.
        </p>
      </div>

      {conversations.length === 0 && !activePartnerId ? (
        <EmptyState
          icon={MessageSquare}
          title="No conversations yet"
          description="Accept a skill exchange request or wait for a partner to accept yours to start chatting in real time."
          action={
            <Link to="/requests" className="btn-primary text-xs">
              View Exchange Requests
            </Link>
          }
        />
      ) : (
        <div className="card grid h-[calc(100vh-220px)] min-h-[500px] overflow-hidden md:grid-cols-[300px_1fr]">
          {/* Sidebar List */}
          <div className="flex flex-col border-r border-stone-200 bg-stone-50/40">
            <div className="border-b border-stone-200 px-4 py-3">
              <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Swap Partners ({conversations.length})
              </p>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-stone-100">
              {conversations.map((conv) => {
                const pid = conv.partner._id;
                const active = pid === activePartnerId;
                const online = onlineUserIds.includes(pid);
                return (
                  <button
                    key={pid}
                    onClick={() => selectConversation(pid)}
                    className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                      active ? 'bg-brand-50/90' : 'hover:bg-white'
                    }`}
                  >
                    <Avatar src={conv.partner.avatar?.url} name={conv.partner.name} size="md" online={online} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-bold text-stone-900">
                          {conv.partner.name}
                        </p>
                        {conv.lastMessage && (
                          <span className="shrink-0 text-[10px] text-stone-400">
                            {formatTimeAgo(conv.lastMessage.createdAt)}
                          </span>
                        )}
                      </div>
                      {conv.skillsLabel && (
                        <p className="mt-0.5 truncate text-[11px] font-medium text-brand-700">
                          {conv.skillsLabel}
                        </p>
                      )}
                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-stone-500">
                          {conv.lastMessage?.content || 'Say hello to start swapping!'}
                        </p>
                        {conv.unreadCount > 0 && (
                          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-700 px-1.5 text-[10px] font-bold text-white">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Thread */}
          <div className="flex flex-col bg-white">
            {activePartner ? (
              <>
                {/* Thread Header */}
                <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3">
                  <Link
                    to={`/users/${activePartner._id}`}
                    className="flex items-center gap-3 group"
                  >
                    <Avatar
                      src={activePartner.avatar?.url}
                      name={activePartner.name}
                      size="md"
                      online={onlineUserIds.includes(activePartner._id)}
                    />
                    <div>
                      <p className="text-sm font-bold text-stone-900 group-hover:text-brand-700">
                        {activePartner.name}
                      </p>
                      <p className="text-xs text-stone-500">
                        {onlineUserIds.includes(activePartner._id) ? (
                          <span className="font-medium text-emerald-600">Online</span>
                        ) : (
                          activePartner.headline || 'Offline'
                        )}
                      </p>
                    </div>
                  </Link>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSessionModalOpen(true)}
                      className="btn-secondary py-1.5 text-xs"
                    >
                      <CalendarPlus className="h-4 w-4" />
                      <span className="hidden sm:inline">Schedule Session</span>
                    </button>
                    <button
                      onClick={() => setReportOpen(true)}
                      className="btn-ghost p-2 text-stone-400 hover:text-rose-600"
                      title="Report user"
                    >
                      <Flag className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-surface-50/40">
                  {loadingMsgs ? (
                    <LoadingSpinner label="Loading messages..." />
                  ) : messages.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center text-center">
                      <MessageSquare className="h-8 w-8 text-stone-300" />
                      <p className="mt-2 text-sm font-medium text-stone-600">
                        Start the conversation with {activePartner.name.split(' ')[0]}!
                      </p>
                      <p className="mt-1 text-xs text-stone-400">
                        Coordinate what to learn first and pick a convenient time.
                      </p>
                    </div>
                  ) : (
                    messages.map((m) => {
                      const isMine = (m.sender?._id || m.sender) === user?._id;
                      return (
                        <div
                          key={m._id}
                          className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                              isMine
                                ? 'rounded-br-md bg-brand-700 text-white'
                                : 'rounded-bl-md border border-stone-200 bg-white text-stone-800'
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words">{m.content}</p>
                            <div
                              className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                                isMine ? 'text-brand-100' : 'text-stone-400'
                              }`}
                            >
                              <span>
                                {new Date(m.createdAt).toLocaleTimeString([], {
                                  hour: 'numeric',
                                  minute: '2-digit',
                                })}
                              </span>
                              {isMine &&
                                (m.readAt ? (
                                  <CheckCheck className="h-3.5 w-3.5 text-brand-200" />
                                ) : (
                                  <Check className="h-3.5 w-3.5" />
                                ))}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}

                  {partnerTyping && (
                    <div className="flex justify-start">
                      <div className="rounded-2xl border border-stone-200 bg-white px-4 py-2 text-xs italic text-stone-500">
                        {activePartner.name.split(' ')[0]} is typing...
                      </div>
                    </div>
                  )}
                  <div ref={endRef} />
                </div>

                {/* Input Bar */}
                <form
                  onSubmit={handleSend}
                  className="flex items-center gap-2 border-t border-stone-200 bg-white px-4 py-3"
                >
                  <input
                    className="input flex-1"
                    placeholder={`Message ${activePartner.name.split(' ')[0]}...`}
                    value={text}
                    onChange={(e) => handleTypingChange(e.target.value)}
                  />
                  <button
                    type="submit"
                    disabled={!text.trim()}
                    className="btn-primary px-4 py-2.5"
                    aria-label="Send message"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-stone-400">
                Select a conversation to start messaging
              </div>
            )}
          </div>
        </div>
      )}

      <SessionModal
        open={sessionModalOpen}
        onClose={() => setSessionModalOpen(false)}
        partners={partners}
        defaultPartnerId={activePartnerId}
      />

      {activePartner && (
        <ReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          targetType="user"
          targetId={activePartner._id}
          reportedUserId={activePartner._id}
          targetLabel={activePartner.name}
        />
      )}
    </div>
  );
};

export default ChatPage;

