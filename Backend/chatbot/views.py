from django.shortcuts import render
from rest_framework.views import APIView
from .serializer import ChatSerializer
from rest_framework.response import Response
from .services.llm import generate_response
from rest_framework import status
from .models import Conversation, Message
from langchain_core.messages import HumanMessage, AIMessage

class ChatLogic(APIView):
    
    def post(self, request):
        serializer = ChatSerializer(data=request.data)
        if serializer.is_valid():
            user_message = serializer.validated_data["message"]
            conversation_id = serializer.validated_data.get("conversation_id")
            try:
                if conversation_id:
                    
                    conversation = Conversation.objects.get(id=conversation_id)
                else:
                    conversation = Conversation.objects.create(
                        title = user_message[:50]
                    )
                    
                chat_history = Message.objects.filter(
                    conversation=conversation 
                ).order_by("created_at", "id")
                
                chat_history = list(chat_history)[-20:]  
                
                answer = generate_response(chat_history,user_message)
                
                Message.objects.create(
                    conversation=conversation,
                    role="user",
                    content=user_message
                )
                
                Message.objects.create(
                    conversation=conversation,
                    role="assistant",
                    content=answer
                )
                
                return Response(
                    {
                        "conversation_id":str(conversation.id),
                        "question":user_message,
                        "response":answer,
                    },
                    status = status.HTTP_200_OK
                )
            
            except Conversation.DoesNotExist:
                return Response(
                    {
                        "error":"conversation not found"
                    },
                    status = status.HTTP_404_NOT_FOUND
                    
                )
                
            except Exception:
                
                return Response(
                    {
                        "error":"unable to process the request"
                    },
                    status=status.HTTP_502_BAD_GATEWAY
                )
            
        return Response(
            serializer.errors,
            status = status.HTTP_400_BAD_REQUEST            
        ) 
    
    def get(self, request, id =None):
        if id:
            conversation = Conversation.objects.get(id=id)
            chat_history = Message.objects.filter(conversation=conversation).order_by("created_at")
            messages = []
            for msg in chat_history:
                messages.append({
                    "id": msg.id,
                    "role": msg.role,
                    "content": msg.content,
                    "created_at": msg.created_at,
                })
            return Response(
                {"conversation": {
                    "conversation_id": str(conversation.id),
                    "title": conversation.title,
                    "created_at": conversation.created_at,
                    },
                 "chat_history": messages},
                status=status.HTTP_200_OK
            )
        conversation = Conversation.objects.all().order_by("-updated_at")
        conversation_list = []
        for conv in conversation:
            conversation_list.append({
                    "conversation_id": str(conv.id),
                    "title": conv.title,
                    "created_at": conv.created_at,
                    "updated_at": conv.updated_at,
            })
        return Response(
            {
                "conversation": conversation_list
            },
            status=status.HTTP_200_OK
        )
    
    def delete(self, request, id):
        
        try:
            conversation = Conversation.objects.get(id=id)
            conversation.delete()
            return Response(
                {
                    "message": "deleted successfully"
                },
                status=status.HTTP_200_OK
            )
        except Conversation.DoesNotExist:
            
            return Response({
                "error": "conversation does not exists"
            },
            status=status.HTTP_404_NOT_FOUND)
        
            
            
            
        