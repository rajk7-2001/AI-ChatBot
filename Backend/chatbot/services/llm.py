import os
import time
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.output_parsers import StrOutputParser
from langchain_core.messages import HumanMessage, AIMessage

load_dotenv()

llm = ChatGoogleGenerativeAI(
    model="gemini-3.5-flash-lite",
    api_key=os.environ["GOOGLE_API_KEY"],
    temperature = 0.1,
    max_output_tokens = 512,
    timeout = 20,
    max_retries = 3,
)
parser = StrOutputParser()

chain = llm | parser

def generate_response(chat_history, user_message):
    
    start = time.perf_counter()

    messages = []

    for msg in chat_history:
        if msg.role == "user":
            messages.append(HumanMessage(content=msg.content))
        elif msg.role == "assistant":
            messages.append(AIMessage(content=msg.content))
            
    messages.append(HumanMessage(content=user_message))
    prompt = f"""Act as a men replying to the message for the user question.
                user question and chat history : {messages}
                response:  try the reduce the response as much as you can.
                """
    response = chain.invoke(prompt)
    elapsed = time.perf_counter() - start
    print(f"[llm] chain.invoke took {elapsed:.2f}s")
    
    return response