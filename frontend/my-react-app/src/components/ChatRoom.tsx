import { useEffect, useState, useRef, useCallback } from 'react';
import type { Chatroom, ChatMessage } from './types';
import { getChatroomsByProject, createChatroomApi, getChatroomMessages, sendChatMessage } from '@/lib/api';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Textarea } from './ui/textarea';

const buildMessageTree = (messages: ChatMessage[]): ChatMessage[] => {
  const messageMap: Map<number, ChatMessage> = new Map(
    messages.map((m) => [m.id, { ...m, children: [] }])
  );
  const tree: ChatMessage[] = [];

  // Link children to parents
  for (const message of messageMap.values()) {
    if (message.parentId && messageMap.has(message.parentId)) {
      const parent = messageMap.get(message.parentId);
      parent?.children.push(message);
    } else if (!message.parentId) {
      tree.push(message);
    }
    // Orphan replies (parent not yet loaded) are ignored until their parent is fetched
  }

  // Sort children for every message chronologically
  for (const message of messageMap.values()){
      if (message.children.length > 1) {
          message.children.sort((a,b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      }
  }

  // Sort root messages chronologically
  tree.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  return tree;
};

const Message = ({ message, onReplySubmit }: { message: ChatMessage, onReplySubmit: (body: string, parentId: number) => void }) => {
    const [isReplying, setIsReplying] = useState(false);
    const [replyBody, setReplyBody] = useState("");
    const [collapsed, setCollapsed] = useState(false);

    const handleReply = () => {
        onReplySubmit(replyBody, message.id);
        setReplyBody("");
        setIsReplying(false);
    };

    const hasChildren = message.children && message.children.length > 0;

    return (
        <Card className="p-3">
            <div className="text-sm font-semibold mb-1 flex items-start gap-1">
                {hasChildren && (
                    <button
                        onClick={() => setCollapsed(c => !c)}
                        className="text-xs text-gray-500 hover:text-gray-700 mt-0.5 cursor-pointer"
                    >
                        {collapsed ? "►" : "▼"}
                    </button>
                )}
                <span>
                    {message.author.anonAlias || message.author.first_name || 'Unknown'}{' '}
                    {message.author.last_name || ''}
                </span>
            </div>
            <div className="text-sm whitespace-pre-line">{message.bodyMd}</div>
            <div className="text-xs text-gray-500 mt-1 flex justify-between items-center">
                <span>{new Date(message.createdAt).toLocaleString()}</span>
                <div className="flex items-center">
                    <Button variant="link" size="sm" className="cursor-pointer" onClick={() => setIsReplying(v => !v)}>Reply</Button>
                </div>
            </div>
            {isReplying && (
                <div className="mt-2 flex gap-2">
                    <Textarea value={replyBody} onChange={e => setReplyBody(e.target.value)} placeholder="Write a reply..."/>
                    <Button onClick={handleReply} className="cursor-pointer">Send</Button>
                </div>
            )}
            {hasChildren && !collapsed && (
                <div className="pl-4 mt-2 border-l-2 space-y-2">
                    {message.children.map(child => <Message key={child.id} message={child} onReplySubmit={onReplySubmit} />)}
                </div>
            )}
            {hasChildren && collapsed && (
                <div className="text-xs text-gray-500 mt-1 italic">{message.children.length} repl{message.children.length === 1 ? 'y' : 'ies'} collapsed</div>
            )}
        </Card>
    );
};

export default function ChatRoomPanel({ projectId }: { projectId: string | undefined }) {
  const [chatrooms, setChatrooms] = useState<Chatroom[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Chatroom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newRoomTitle, setNewRoomTitle] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const observer = useRef<IntersectionObserver>();

  const fetchMessages = async (roomId: number, offset: number, replace = false) => { // 🔄 updated
    if (loading) return;
    setLoading(true);
    const { success, data } = await getChatroomMessages(roomId, 50, offset);
    if (success) {
      setMessages(prev =>
        replace ? data : [...prev, ...data]
      );
      if (data.length < 50) {
        setHasMore(false);
      }
    }
    setLoading(false);
  };

  const lastMessageRef = useCallback((node: HTMLDivElement) => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        if(selectedRoom) fetchMessages(selectedRoom.id, messages.length);
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, hasMore, selectedRoom, messages.length]);

  useEffect(() => {
    if (!projectId) return;
    const fetchRooms = async () => {
      const { success, data } = await getChatroomsByProject(parseInt(projectId));
      if (success) setChatrooms(data);
    };
    fetchRooms();
  }, [projectId]);

  useEffect(() => {
    if (selectedRoom) {
        setMessages([]);
        setHasMore(true);
        fetchMessages(selectedRoom.id, 0, true);
    }
  }, [selectedRoom]);

  useEffect(() => {
    if (!selectedRoom) return;
    const interval = setInterval(async () => {
      const { success, data } = await getChatroomMessages(selectedRoom.id, 50, 0);
      if (success && data.length > 0) {
        setMessages(prev => {
          const existingIds = new Set(prev.map(m => m.id));
          const newOnes = data.filter((m: { id: number; }) => !existingIds.has(m.id));
          return [...newOnes, ...prev];
        });
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [selectedRoom]);

  const handleCreateRoom = async () => {
    if (!projectId || !newRoomTitle.trim()) return;
    const { success, data } = await createChatroomApi(parseInt(projectId), newRoomTitle.trim());
    if (success && data) {
      setChatrooms((prev) => [...prev, data]);
      setSelectedRoom(data); // Auto-select the new room
      setNewRoomTitle('');
    }
  };

  const handleSendMessage = async (body: string, parentId?: number) => {
    if (!selectedRoom || !body.trim()) return;
    const { success, data: newMsg } = await sendChatMessage(selectedRoom.id, body.trim(), false, parentId);

    if (success && newMsg) {
      // Optimistically prepend the new message to our flat list.
      // `buildMessageTree` will handle nesting it correctly in the next render.
      setMessages(prevMessages => [newMsg, ...prevMessages]);

      // Clear the appropriate input box
      if (!parentId) {
        setMessageBody('');
      }
    }
  };

  // Comment follow functionality has been disabled for chatrooms.

  return (
    <div className="flex h-[66vh]">
      {/* Chatroom list */}
      <div className="w-64 border-r border-gray-200 p-4 space-y-4">
        <h3 className="font-semibold">Chatrooms</h3>
        <div className="space-y-2 overflow-y-auto max-h-48 pr-2">
          {chatrooms.map((room) => (
            <button
              key={room.id}
              onClick={() => setSelectedRoom(room)}
              className={`block w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 cursor-pointer ${
                selectedRoom?.id === room.id ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
              }`}
            >
              {room.title}
            </button>
          ))}
        </div>
        <div className="pt-4 border-t">
          <input
            type="text"
            placeholder="New chatroom title"
            value={newRoomTitle}
            onChange={(e) => setNewRoomTitle(e.target.value)}
            className="w-full border rounded px-2 py-1 text-sm"
          />
          <Button className="w-full mt-2 cursor-pointer" onClick={handleCreateRoom}>
            Create
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 flex flex-col">
        {selectedRoom ? (
          <>
            <div className="border-b px-4 py-2 font-semibold">{selectedRoom.title}</div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[calc(66vh-8rem)] flex flex-col-reverse">
              <div>
                {loading && <div className='text-center'>Loading more messages...</div>}
                {!hasMore && <div className='text-center text-sm text-gray-500 py-4'>End of conversation</div>}
                {(() => {
                    const rootMessages = buildMessageTree(messages);
                    return rootMessages.map((msg, index) => {
                        // The ref is attached to the oldest (top-most) message to trigger loading more.
                        if (index === 0) {
                            return <div ref={lastMessageRef} key={msg.id}><Message message={msg} onReplySubmit={handleSendMessage} /></div>
                        }
                        return <Message key={msg.id} message={msg} onReplySubmit={handleSendMessage} />
                    })
                })()}
              </div>
            </div>
            <div className="border-t p-4 flex gap-2">
              <Textarea
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                placeholder="Type your message..."
                className="flex-1"
              />
              <Button onClick={() => handleSendMessage(messageBody)} className="cursor-pointer">Send</Button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            Select a chatroom or create one to start chatting.
          </div>
        )}
      </div>
    </div>
  );
} 