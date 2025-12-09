// A simple event bus for cross-component communication
type EventCallback = (...args: any[]) => void;

interface EventBus {
  [eventName: string]: EventCallback[];
}

const eventBus: EventBus = {};

export const subscribe = (event: string, callback: EventCallback): (() => void) => {
  if (!eventBus[event]) {
    eventBus[event] = [];
  }
  
  eventBus[event].push(callback);
  
  // Return unsubscribe function
  return () => {
    eventBus[event] = eventBus[event].filter(cb => cb !== callback);
  };
};

export const publish = (event: string, ...args: any[]): void => {
  if (eventBus[event]) {
    eventBus[event].forEach(callback => {
      callback(...args);
    });
  }
};

// Event names constants
export const EVENTS = {
  CHATS_DELETED: 'CHATS_DELETED'
};
