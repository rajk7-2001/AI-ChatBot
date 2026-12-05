from django.urls import path
from .views import ChatLogic

urlpatterns = [
    path('chat/', ChatLogic.as_view(), name="chat"),
    path('conversation/', ChatLogic.as_view(), name="all-conversation"),
    path('conversation/<uuid:id>/',ChatLogic.as_view(), name="particular-conversation"),
]