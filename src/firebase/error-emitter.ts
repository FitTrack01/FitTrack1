type EventMap = {
    'permission-error': (error: any) => void;
    [key: string]: (...args: any[]) => void;
};
  
class EventEmitter<T extends EventMap> {
    private events: { [K in keyof T]?: T[K][] } = {};

    on<K extends keyof T>(event: K, listener: T[K]) {
        if (!this.events[event]) {
            this.events[event] = [];
        }
        this.events[event]!.push(listener);
    }

    off<K extends keyof T>(event: K, listener: T[K]) {
        if (!this.events[event]) {
            return;
        }
        this.events[event] = this.events[event]!.filter(l => l !== listener);
    }

    emit<K extends keyof T>(event: K, ...args: Parameters<T[K]>) {
        if (!this.events[event]) {
            return;
        }
        this.events[event]!.forEach(listener => listener(...args));
    }
}
  
export const errorEmitter = new EventEmitter<EventMap>();
