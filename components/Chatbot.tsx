import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import { ChatBubbleIcon, XIcon } from './Icons';
import { CHATBOT_SYSTEM_PROMPT } from '../services/knowledgeBase';
import { logChatMessage, logActivity, generateSessionId, ActivityEvents } from '../services/loggingService';
import { Task } from '../types';

interface Message {
    role: 'user' | 'model';
    text: string;
}

interface ChatbotProps {
    userTimeline?: Task[];
    graduationDate?: string;
}

const TypingIndicator: React.FC = () => (
    <div className="flex items-center space-x-1 p-2">
        <span className="text-sm text-gray-500">Crimson Guide is typing</span>
        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
    </div>
);

// Generate user context based on their timeline
const generateUserContext = (timeline: Task[] | undefined, graduationDate: string | undefined): string => {
    if (!timeline || timeline.length === 0) {
        return `
## USER CONTEXT
The user has NOT yet generated a personalized timeline. When they ask about their progress or remaining courses:
- Encourage them to generate a timeline first using the "Create My Plan" feature
- Explain that once they have a timeline, you can give personalized suggestions
- You can still explain the general program requirements
`;
    }

    const today = new Date();
    const currentTasks = timeline.filter(t => {
        const startDate = new Date(t.start_date);
        const endDate = new Date(t.end_date);
        return today >= startDate && today <= endDate;
    });

    const completedTasks = timeline.filter(t => {
        const endDate = new Date(t.end_date);
        return today > endDate;
    });

    const upcomingTasks = timeline.filter(t => {
        const startDate = new Date(t.start_date);
        return today < startDate;
    });

    const courseworkTask = timeline.find(t => t.phase === 'Coursework' && t.name.toLowerCase().includes('coursework'));
    const comprehensiveExamTask = timeline.find(t => t.name.toLowerCase().includes('comprehensive'));
    const prospectusTask = timeline.find(t => t.name.toLowerCase().includes('prospectus'));
    const proposalTask = timeline.find(t => t.name.toLowerCase().includes('proposal'));
    const defenseTask = timeline.find(t => t.name.toLowerCase().includes('defense'));

    return `
## USER'S PERSONALIZED TIMELINE CONTEXT

**Target Graduation Date:** ${graduationDate || 'Not specified'}
**Today's Date:** ${today.toLocaleDateString()}

### CURRENT STATUS:
${currentTasks.length > 0
            ? `The user is currently working on: ${currentTasks.map(t => `**${t.name}** (${t.phase})`).join(', ')}`
            : 'No active milestone right now based on the timeline.'}

### COMPLETED MILESTONES (${completedTasks.length}):
${completedTasks.length > 0
            ? completedTasks.map(t => `- ✅ ${t.name} (completed by ${new Date(t.end_date).toLocaleDateString()})`).join('\n')
            : '- None yet'}

### UPCOMING MILESTONES (${upcomingTasks.length}):
${upcomingTasks.slice(0, 5).map(t => `- ⏳ ${t.name} (starts ${new Date(t.start_date).toLocaleDateString()})`).join('\n')}
${upcomingTasks.length > 5 ? `- ... and ${upcomingTasks.length - 5} more` : ''}

### PHASE ANALYSIS:
${courseworkTask ? `- **Coursework Phase:** ${new Date(courseworkTask.start_date).toLocaleDateString()} to ${new Date(courseworkTask.end_date).toLocaleDateString()}` : ''}
${comprehensiveExamTask ? `- **Comprehensive Exam:** ${new Date(comprehensiveExamTask.start_date).toLocaleDateString()} to ${new Date(comprehensiveExamTask.end_date).toLocaleDateString()}` : ''}
${prospectusTask ? `- **Prospectus:** ${new Date(prospectusTask.start_date).toLocaleDateString()} to ${new Date(prospectusTask.end_date).toLocaleDateString()}` : ''}
${proposalTask ? `- **Proposal:** ${new Date(proposalTask.start_date).toLocaleDateString()} to ${new Date(proposalTask.end_date).toLocaleDateString()}` : ''}
${defenseTask ? `- **Defense:** ${new Date(defenseTask.start_date).toLocaleDateString()} to ${new Date(defenseTask.end_date).toLocaleDateString()}` : ''}

### HOW TO USE THIS CONTEXT:
When the user asks about their progress, remaining courses, or next steps:
1. Reference their CURRENT phase and what they should be working on
2. Tell them what's coming NEXT based on their timeline
3. Give specific advice for their current milestone
4. If they ask about "remaining courses," explain based on their phase:
   - If in Coursework phase: They have 48 hours (16 courses) to complete - 7 AIL, 4 BER, 2 Foundations, 3 Electives
   - If past Coursework: Course requirements are complete, focus on dissertation milestones
`;
};

export const Chatbot: React.FC<ChatbotProps> = ({ userTimeline, graduationDate }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [chat, setChat] = useState<Chat | null>(null);
    const [sessionId] = useState<string>(() => generateSessionId());
    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    // Initialize chat with user context
    useEffect(() => {
        const userContext = generateUserContext(userTimeline, graduationDate);
        const fullSystemPrompt = `${CHATBOT_SYSTEM_PROMPT}\n\n${userContext}`;

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        const chatSession = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: fullSystemPrompt
            }
        });
        setChat(chatSession);

        // Set welcome message based on context
        const welcomeMsg = userTimeline && userTimeline.length > 0
            ? `Hi! I'm the Crimson Guide. I can see you have a timeline targeting graduation on **${graduationDate}**.\n\nI can help you understand:\n• Your current progress and next steps\n• Remaining requirements\n• Milestone details and deadlines\n• Course information\n\nWhat would you like to know about your PhD journey?`
            : `Hi! I'm the Crimson Guide, your PhD program assistant.\n\nI notice you haven't generated a timeline yet. I can still help with:\n• Program requirements (courses, credits)\n• Milestone explanations\n• General timeline questions\n\n💡 **Tip:** Generate a personalized timeline to get advice specific to YOUR progress!\n\nWhat would you like to know?`;

        setMessages([{ role: 'model', text: welcomeMsg }]);
    }, [userTimeline, graduationDate]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    const handleToggleChat = () => {
        const newState = !isOpen;
        setIsOpen(newState);
        logActivity(newState ? ActivityEvents.CHAT_OPEN : ActivityEvents.CHAT_CLOSE);
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading || !chat) return;

        const userMessage: Message = { role: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);

        logChatMessage('user', input, sessionId);

        const userInput = input;
        setInput('');
        setIsLoading(true);

        try {
            const result = await chat.sendMessageStream({ message: userInput });
            let text = '';
            setMessages(prev => [...prev, { role: 'model', text: '' }]);

            for await (const chunk of result) {
                text += chunk.text;
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1].text = text;
                    return newMessages;
                });
            }

            logChatMessage('assistant', text, sessionId);

        } catch (error) {
            console.error('Error sending message:', error);
            const errorMsg = 'Sorry, I encountered an error. Please try again.';
            setMessages(prev => [...prev, { role: 'model', text: errorMsg }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <button
                onClick={handleToggleChat}
                className="fixed bottom-6 right-6 bg-red-800 text-white rounded-full p-4 shadow-lg hover:bg-red-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-transform hover:scale-110 z-50"
                aria-label="Toggle chatbot"
            >
                {isOpen ? <XIcon className="w-6 h-6" /> : <ChatBubbleIcon className="w-6 h-6" />}
            </button>

            {isOpen && (
                <div className="fixed bottom-24 right-6 w-full max-w-sm h-[60vh] bg-white rounded-xl shadow-2xl flex flex-col border border-gray-200 z-50">
                    <header className="p-4 border-b bg-gradient-to-r from-red-800 to-red-900 rounded-t-xl">
                        <h3 className="font-bold text-lg text-white">Crimson Guide</h3>
                        <p className="text-sm text-red-100">
                            {userTimeline && userTimeline.length > 0
                                ? `📍 Tracking your progress to ${graduationDate}`
                                : 'Your PhD Program Assistant'}
                        </p>
                    </header>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.map((msg, index) => (
                            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] rounded-lg px-3 py-2 ${msg.role === 'user' ? 'bg-red-800 text-white' : 'bg-gray-100 text-gray-800'}`}>
                                    <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                                </div>
                            </div>
                        ))}
                        {isLoading && <TypingIndicator />}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-4 border-t bg-white rounded-b-xl">
                        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Ask about your progress, courses..."
                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 text-sm"
                                disabled={isLoading}
                                aria-label="Chat input"
                            />
                            <button
                                type="submit"
                                disabled={isLoading || !input.trim()}
                                className="bg-red-800 text-white font-semibold py-2 px-4 rounded-md shadow-sm hover:bg-red-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-red-400 disabled:cursor-not-allowed transition-colors"
                            >
                                Send
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};
