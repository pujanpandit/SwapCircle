import React from "react";
import ChatList from "../../components/ChatList";

const ChatPage = () => {
  return (
    <div>
      <h2 style={{ textAlign: "center" }}>Your Chats</h2>
      <ChatList />
    </div>
  );
};

export default ChatPage;
