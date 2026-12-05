import axios from "axios";

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
});

export const sendMessage = async(message, converationId) => {

    const payload = {
        message : message
    };

    if (converationId){
        payload.conversation_id = converationId; 
    };

    const response = await API.post("/chat/", payload);

    return response.data;

};


export const getConversations = async() => {
    const response = await API.get("/conversation/");

    return response.data;
};

export const getConversation = async(id) => {
    const response = await API.get(`conversation/${id}/`);
    return response.data;
};

export const deleteConversation = async(id) => {
    const response = await API.delete(`conversation/${id}/`);
    return response.data;
};