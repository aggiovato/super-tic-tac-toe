import type { ChatMessages } from '../../sections/chat.model';

export const chatEs: ChatMessages = {
  open: (unread) => (unread > 0 ? `Chat, ${unread} sin leer` : 'Chat'),
  title: 'Chat',
  close: 'Cerrar',
  empty: 'Aún no hay mensajes.',
  placeholder: 'Mensaje',
  send: 'Enviar',
  left: (count) => (count === 1 ? 'Queda 1 carácter' : `Quedan ${count} caracteres`),
  sending: 'Enviando…',
  refused: (reason) => (reason === 'too-fast' ? 'No enviado: muy seguidos.' : 'No enviado.'),
  retry: 'Reintentar',
  discard: 'Descartar',
  you: 'Tú',
  rival: 'Rival',
  incoming: (text) => `Rival: ${text}`,
};
