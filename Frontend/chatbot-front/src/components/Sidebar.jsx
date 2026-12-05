function Sidebar({
    conversations = [],
    activeConversationId,
    onNewChat,
    onSelectConversation,
    onDeleteConversation,
}) {
    return (
        <div className="sidebar">
            <h2>My AI Chatbot</h2>
            <button className="new-chat-btn" onClick={onNewChat}>New Chat</button>
            <h3>History</h3>
            <div className="conversation-list">
                {conversations.length === 0 && (
                    <p className="empty-history">No conversations yet.</p>
                )}
                {conversations.map((conversation) => {
                    const id = conversation.conversation_id || conversation.id;

                    return (
                        <div
                            key={id}
                            className={`conversation-item ${activeConversationId === id ? "active" : ""}`}
                        >
                            <span onClick={() => onSelectConversation(id)}>
                                {conversation.title || "New conversation"}
                            </span>
                            <button
                                type="button"
                                aria-label={`Delete ${conversation.title || "conversation"}`}
                                onClick={() => onDeleteConversation(id)}
                            >
                                Delete
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default Sidebar;