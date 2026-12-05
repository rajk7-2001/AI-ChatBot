import { useState } from "react";

function MessageInput({onSendMessage, loading}){
    
    const [message, setMessage] = useState("");

    const handleSubmit = (e) => {

        e.preventDefault();

        if(!message.trim() || loading){
            return;
        }

        onSendMessage(message)
        setMessage("")
    };

    return (
        <form className="message-input" onSubmit={handleSubmit}>
            <input type="text"  placeholder="Ask me anything" value={message} onChange={(e) => setMessage(e.target.value)} disabled={loading} />
            <button type="submit" disabled={loading}>send</button>
        </form>
    ); 
}

export default MessageInput;