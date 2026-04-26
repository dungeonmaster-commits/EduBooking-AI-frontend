import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate }      from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence }     from 'framer-motion';
import { Send, Search, ArrowLeft, MessageCircle } from 'lucide-react';
import { useAuthStore }  from '../../store/auth.store';
import Avatar            from '../../components/ui/Avatar';
import Skeleton          from '../../components/ui/Skeleton';
import { formatRelative } from '../../utils/format';
import { cn }            from '../../utils/cn';
import toast             from 'react-hot-toast';
import client            from '../../api/client';

// API calls inline for messaging
const messagingApi = {
  getConversations: ()           => client.get('/messages/conversations'),
  getConversation:  (userId, p)  => client.get(`/messages/${userId}`, { params: p }),
  sendMessage:      (userId, d)  => client.post(`/messages/${userId}`, d),
  getUnreadCount:   ()           => client.get('/messages/unread/count'),
};

export default function MessagesPage() {
  const { userId: paramUserId } = useParams();
  const { user }   = useAuthStore();
  const navigate   = useNavigate();
  const qc         = useQueryClient();
  const bottomRef  = useRef(null);
  const [activeUserId, setActiveUserId] = useState(paramUserId || null);
  const [message,      setMessage]      = useState('');
  const [search,       setSearch]       = useState('');


  // Fetch conversations
  const { data: convsData, isLoading: convsLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn:  () => messagingApi.getConversations(),
    refetchInterval: 10000, // poll every 10s
  });

  // Fetch active conversation
  const { data: msgData, isLoading: msgLoading } = useQuery({
    queryKey: ['messages', activeUserId],
    queryFn:  () => messagingApi.getConversation(activeUserId, { limit: 50 }),
    enabled:  !!activeUserId,
    refetchInterval: 5000,
  });

  // Send message
  const sendMutation = useMutation({
    mutationFn: () => messagingApi.sendMessage(activeUserId, { content: message }),
    onSuccess:  () => {
      qc.invalidateQueries(['messages', activeUserId]);
      qc.invalidateQueries(['conversations']);
      setMessage('');
    },
    onError: () => toast.error('Failed to send message'),
  });

  // Auto scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgData]);

  // Set active from URL param
  useEffect(() => {
    if (paramUserId) setActiveUserId(paramUserId);
  }, [paramUserId]);

  const conversations  = convsData?.data || [];
  const messages       = msgData?.data?.messages || [];
  const otherUser      = msgData?.data?.otherUser;

  const filtered = conversations.filter((c) => {
    const name = `${c.user?.profile?.firstName} ${c.user?.profile?.lastName}`.toLowerCase();
    return name.includes(search.toLowerCase());
  });

  const handleSelectConv = (userId) => {
    setActiveUserId(userId);
    navigate(`/messages/${userId}`);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    sendMutation.mutate();
  };

  return (
    <div className="flex h-[calc(100vh-5rem)] gap-0 glass-card rounded-2xl overflow-hidden">

      {/* ── Conversations sidebar ──────────────────────────────── */}
      <div className="w-80 border-r border-app-border flex flex-col shrink-0">
        <div className="p-4 border-b border-app-border">
          <h2 className="font-semibold text-slate-200 mb-3">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2
              w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-app-surface border border-app-border
                rounded-xl pl-9 pr-3 py-2 text-sm text-slate-300
                placeholder:text-slate-500 focus:outline-none
                focus:ring-2 focus:ring-violet-500/40"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {convsLoading ? (
            <div className="p-4 space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex gap-3 items-center">
                  <Skeleton className="w-10 h-10 rounded-full shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-24" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 px-4">
              <MessageCircle className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-slate-500 text-sm">No conversations yet</p>
            </div>
          ) : (
            filtered.map((conv) => {
              const name = `${conv.user?.profile?.firstName} ${conv.user?.profile?.lastName}`;
              const isActive = conv.user?.id === activeUserId;
              return (
                <button
                  key={conv.user?.id}
                  onClick={() => handleSelectConv(conv.user?.id)}
                  className={cn(
                    'w-full flex items-center gap-3 p-4 transition-all',
                    'hover:bg-app-hover border-b border-app-border/50 text-left',
                    isActive && 'bg-violet-500/10 border-l-2 border-l-violet-500'
                  )}
                >
                  <div className="relative">
                    <Avatar name={name} src={conv.user?.profile?.avatarUrl} size="md" />
                    {conv.unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5
                        rounded-full bg-violet-500 text-white text-xs
                        flex items-center justify-center font-medium">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className={cn(
                        'text-sm font-medium truncate',
                        conv.unreadCount > 0 ? 'text-slate-100' : 'text-slate-300'
                      )}>
                        {name}
                      </span>
                      <span className="text-xs text-slate-600 shrink-0 ml-2">
                        {formatRelative(conv.lastMessage?.createdAt)}
                      </span>
                    </div>
                    <p className={cn(
                      'text-xs truncate mt-0.5',
                      conv.unreadCount > 0 ? 'text-slate-300 font-medium' : 'text-slate-500'
                    )}>
                      {conv.lastMessage?.isMine && 'You: '}
                      {conv.lastMessage?.content}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* ── Chat area ─────────────────────────────────────────── */}
      {!activeUserId ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <MessageCircle className="w-16 h-16 text-slate-700 mx-auto mb-4" />
            <p className="text-slate-400 font-medium">Select a conversation</p>
            <p className="text-slate-600 text-sm mt-1">
              Choose from your conversations or start a new one
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-w-0">
          {/* Chat header */}
          <div className="flex items-center gap-3 p-4 border-b border-app-border">
            <button
              onClick={() => { setActiveUserId(null); navigate('/messages'); }}
              className="text-slate-400 hover:text-slate-200 transition-colors mr-1"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            {otherUser && (
              <>
                <Avatar
                  name={`${otherUser.profile?.firstName} ${otherUser.profile?.lastName}`}
                  src={otherUser.profile?.avatarUrl}
                  size="sm"
                />
                <div>
                  <p className="font-medium text-slate-200 text-sm">
                    {otherUser.profile?.firstName} {otherUser.profile?.lastName}
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {msgLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className={`flex ${i % 2 === 0 ? '' : 'justify-end'}`}>
                    <Skeleton className={`h-10 rounded-2xl ${i % 2 === 0 ? 'w-48' : 'w-36'}`} />
                  </div>
                ))}
              </div>
            ) : (
              <AnimatePresence>
                {messages.map((msg) => {
                  const isMine = msg.sender?.id === user?.id;
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex gap-2 ${isMine ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isMine && (
                        <Avatar
                          name={`${msg.sender?.profile?.firstName}`}
                          src={msg.sender?.profile?.avatarUrl}
                          size="xs"
                          className="mt-auto mb-1"
                        />
                      )}
                      <div className={cn(
                        'max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm',
                        isMine
                          ? 'bg-violet-600 text-white rounded-br-sm'
                          : 'bg-app-surface border border-app-border text-slate-300 rounded-bl-sm'
                      )}>
                        {msg.isDeleted ? (
                          <span className="italic opacity-60">Message deleted</span>
                        ) : msg.content}
                        <p className={cn(
                          'text-xs mt-1',
                          isMine ? 'text-violet-200' : 'text-slate-500'
                        )}>
                          {formatRelative(msg.createdAt)}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend}
            className="p-4 border-t border-app-border flex gap-3">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-app-surface border border-app-border
                rounded-xl px-4 py-2.5 text-sm text-slate-300
                placeholder:text-slate-500 focus:outline-none
                focus:ring-2 focus:ring-violet-500/40"
            />
            <button
              type="submit"
              disabled={!message.trim() || sendMutation.isPending}
              className="w-10 h-10 rounded-xl bg-violet-600 hover:bg-violet-500
                flex items-center justify-center transition-colors
                disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4 text-white" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}