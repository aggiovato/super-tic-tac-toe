import type { ChatMessages } from '../../sections/chat.model';

export const chatEn: ChatMessages = {
  open: (unread) => (unread > 0 ? `Chat, ${unread} unread` : 'Chat'),
  title: 'Chat',
  close: 'Close',
  empty: 'No messages yet.',
  placeholder: 'Message',
  send: 'Send',
  left: (count) => (count === 1 ? '1 character left' : `${count} characters left`),
  sending: 'Sending…',
  refused: (reason) => (reason === 'too-fast' ? 'Not sent: too fast.' : 'Not sent.'),
  retry: 'Retry',
  discard: 'Discard',
  you: 'You',
  rival: 'Rival',
  incoming: (text) => `Rival: ${text}`,
};
