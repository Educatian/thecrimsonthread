import { supabase } from './supabaseClient';

// Generate a unique session ID for grouping chat messages
export const generateSessionId = (): string => {
    return crypto.randomUUID();
};

// Log a chat message to Supabase
export const logChatMessage = async (
    role: 'user' | 'assistant',
    content: string,
    sessionId: string
): Promise<void> => {
    try {
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) return; // Don't log if not authenticated

        const { error } = await supabase
            .from('chatbot_messages')
            .insert({
                user_id: user.id,
                role: role,
                content: content,
                session_id: sessionId,
            });

        if (error) {
            console.error('Error logging chat message:', error);
        }
    } catch (err) {
        console.error('Failed to log chat message:', err);
    }
};

// Log user activity/events to Supabase
export const logActivity = async (
    eventType: string,
    eventData?: Record<string, unknown>,
    page?: string
): Promise<void> => {
    try {
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) return; // Don't log if not authenticated

        const { error } = await supabase
            .from('activity_logs')
            .insert({
                user_id: user.id,
                event_type: eventType,
                event_data: eventData || null,
                page: page || window.location.pathname,
            });

        if (error) {
            console.error('Error logging activity:', error);
        }
    } catch (err) {
        console.error('Failed to log activity:', err);
    }
};

// Common event types
export const ActivityEvents = {
    PAGE_VIEW: 'page_view',
    TASK_CLICK: 'task_click',
    TIMELINE_GENERATE: 'timeline_generate',
    CALENDAR_EXPORT: 'calendar_export',
    HISTORY_LOAD: 'history_load',
    HISTORY_DELETE: 'history_delete',
    CHAT_OPEN: 'chat_open',
    CHAT_CLOSE: 'chat_close',
    SIGN_IN: 'sign_in',
    SIGN_OUT: 'sign_out',
} as const;
