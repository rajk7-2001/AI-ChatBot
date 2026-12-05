function ChatWindow({ messages = [], loading = false }) {
    return (
        <div className="chat-window">
            {
                messages.length === 0 && (
                    <div className="welcome-message">
                        <h1>How can i help you today?</h1>
                    </div>
                )
            }

            {
                messages.map((msg, index) => (
                    <div key={msg.id || index} className={`message ${msg.role}`}>
                        <strong>{msg.role === "user" ? "You" : "AI"}</strong>
                        <p>{msg.content}</p>
                    </div>
                ))
            }
            {loading && (
                <div className="loading">
                    AI is thinking
                </div>
            )}
        </div>
    );
}

export default ChatWindow;