import { Injectable } from '@nestjs/common';
import { ChatMessage } from './chat.gateway';

@Injectable()
export class ChatService {
  private messages: ChatMessage[] = [];
  private rooms = new Set<string>();

  async saveMessage(message: ChatMessage): Promise<ChatMessage> {
    this.messages.push(message);
    return message;
  }

  async getMessagesByRoom(
    roomId: string,
    limit: number = 50,
  ): Promise<ChatMessage[]> {
    return this.messages
      .filter((msg) => msg.roomId === roomId)
      .sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
      )
      .slice(-limit);
  }

  async createRoom(roomId: string): Promise<void> {
    this.rooms.add(roomId);
  }

  async getRooms(): Promise<string[]> {
    return Array.from(this.rooms);
  }

  async deleteRoom(roomId: string): Promise<void> {
    this.rooms.delete(roomId);
    // Optionally delete messages for this room
    this.messages = this.messages.filter((msg) => msg.roomId !== roomId);
  }

  async getMessageById(messageId: string): Promise<ChatMessage | null> {
    return this.messages.find((msg) => msg.id === messageId) || null;
  }

  async deleteMessage(messageId: string, userId: string): Promise<boolean> {
    const messageIndex = this.messages.findIndex(
      (msg) => msg.id === messageId && msg.senderId === userId,
    );

    if (messageIndex !== -1) {
      this.messages.splice(messageIndex, 1);
      return true;
    }

    return false;
  }
}
