import { supabase } from './supabaseClient';
import { Task } from '../types';

export interface TimelineHistory {
    id: string;
    user_id: string;
    graduation_date: string;
    tasks: Task[];
    created_at: string;
}

export const saveTimeline = async (graduationDate: string, tasks: Task[]): Promise<{ error: Error | null }> => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { error: new Error('User not authenticated') };
    }

    const { error } = await supabase
        .from('timeline_history')
        .insert({
            user_id: user.id,
            graduation_date: graduationDate,
            tasks: tasks,
        });

    if (error) {
        console.error('Error saving timeline:', error);
        return { error: new Error(error.message) };
    }

    return { error: null };
};

export const getHistory = async (): Promise<{ data: TimelineHistory[] | null; error: Error | null }> => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { data: null, error: new Error('User not authenticated') };
    }

    const { data, error } = await supabase
        .from('timeline_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching history:', error);
        return { data: null, error: new Error(error.message) };
    }

    return { data: data as TimelineHistory[], error: null };
};

export const deleteHistoryItem = async (id: string): Promise<{ error: Error | null }> => {
    const { error } = await supabase
        .from('timeline_history')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting history item:', error);
        return { error: new Error(error.message) };
    }

    return { error: null };
};
