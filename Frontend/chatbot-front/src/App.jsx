import { useCallback, useEffect, useState } from "react";

import Sidebar from "./components/Sidebar";
import MessageInput from "./components/MessageInput";
import ChatWindow from "./components/ChatWindow";

import {
    sendMessage,
    getConversations,
    getConversation,
    deleteConversation,
} from "./services/Api";

import "./App.css";

function App() {
    const [conversations, setConversations] = useState([]);
    const [conversationId, setConversationId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Load all conversations
    const loadConversations = useCallback(async () => {
        try {
            const data = await getConversations();

            console.log("Conversation API response:", data);

            // Handle different possible JSON response formats
            const conversationData = Array.isArray(data)
                ? data
                : data.conversations || data.conversation || data.results || [];

            setConversations(conversationData);

            console.log("Conversations loaded:", conversationData);

        } catch (err) {
            console.error("Error loading conversations:", err);
            setError("Unable to load conversation history.");
        }
    }, []);

    // Load conversation history when the application starts
    useEffect(() => {
        Promise.resolve().then(loadConversations);
    }, [loadConversations]);

    // Send a new message
    const handleSendMessage = async (message) => {
        if (!message.trim() || loading) return;

        // Display user message immediately
        const userMessage = {
            id: Date.now(),
            role: "user",
            content: message,
        };

        setMessages((previousMessages) => [
            ...previousMessages,
            userMessage,
        ]);

        setLoading(true);
        setError("");

        try {
            const data = await sendMessage(message, conversationId);

            console.log("Chat API response:", data);

            // Store the conversation ID returned by Django
            setConversationId(data.conversation_id);

            // Display AI response
            const assistantMessage = {
                id: Date.now() + 1,
                role: "assistant",
                content: data.response,
            };

            setMessages((previousMessages) => [
                ...previousMessages,
                assistantMessage,
            ]);

            // Refresh sidebar history
            await loadConversations();

        } catch (err) {
            console.error("Error sending message:", err);

            setError("Unable to get an AI response. Please try again.");

        } finally {
            setLoading(false);
        }
    };

    // Select an existing conversation from sidebar
    const handleSelectConversation = async (id) => {
        try {
            setLoading(true);
            setError("");

            const data = await getConversation(id);

            console.log("Selected conversation response:", data);

            setConversationId(id);

            // Handle different possible JSON response formats
            const history =
                data.chat_history ||
                data.messages ||
                data.conversation?.messages ||
                [];

            setMessages(
                history.map((msg, index) => ({
                    id: msg.id || index,
                    role: msg.role,
                    content: msg.content,
                }))
            );

        } catch (err) {
            console.error("Error loading selected conversation:", err);
            setError("Unable to load this conversation.");

        } finally {
            setLoading(false);
        }
    };

    // Start a new chat
    const handleNewChat = () => {
        setConversationId(null);
        setMessages([]);
        setError("");
    };

    // Delete a conversation
    const handleDeleteConversation = async (id) => {
        try {
            await deleteConversation(id);

            setConversations((previousConversations) =>
                previousConversations.filter(
                    (conversation) => (conversation.conversation_id || conversation.id) !== id
                )
            );

            // If the deleted conversation is currently open,
            // reset the chat window
            if (conversationId === id) {
                handleNewChat();
            }

        } catch (err) {
            console.error("Error deleting conversation:", err);
            setError("Unable to delete conversation.");
        }
    };

    // Debug: Check whether messages reach React state
    useEffect(() => {
        console.log("Messages updated in React state:", messages);
    }, [messages]);

    return (
        <div className="app-container">

            {/* Sidebar */}
            <Sidebar
                conversations={conversations}
                activeConversationId={conversationId}
                onNewChat={handleNewChat}
                onSelectConversation={handleSelectConversation}
                onDeleteConversation={handleDeleteConversation}
            />

            {/* Main chat area */}
            <div className="main-content">

                <ChatWindow
                    messages={messages}
                    loading={loading}
                />

                {error && (
                    <p className="error-message">
                        {error}
                    </p>
                )}

                <MessageInput
                    onSendMessage={handleSendMessage}
                    loading={loading}
                />

            </div>
        </div>
    );
}

export default App;
