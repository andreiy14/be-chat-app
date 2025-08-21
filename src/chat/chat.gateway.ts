import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { WsJwtAuthGuard } from './guards/ws-jwt-auth.guard';
import { ChatService } from './chat.service';

export interface ChatMessage {
  id: string;
  content: string;
  senderId: string;
  senderName: string;
  roomId: string;
  timestamp: Date;
}

export interface JoinRoomDto {
  roomId: string;
}

export interface SendMessageDto {
  content: string;
  roomId: string;
}

interface AuthenticatedSocket extends Socket {
  user: {
    id: string;
    username: string;
  };
}

@WebSocketGateway({
  cors: {
    origin: true,
    credentials: true,
  },
  namespace: '/chat',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedUsers = new Map<
    string,
    { userId: string; username: string }
  >();

  constructor(private chatService: ChatService) {}

  handleConnection(client: Socket) {
    client.emit('connected', {
      userId: client.id,
      username: 'Guest',
    });
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    const userInfo = this.connectedUsers.get(client.id);
    if (userInfo) {
      this.connectedUsers.delete(client.id);
      // Notify other users that this user has disconnected
      client.broadcast.emit('userDisconnected', {
        userId: userInfo.userId,
        username: userInfo.username,
      });
    }
  }

  @UseGuards(WsJwtAuthGuard)
  @SubscribeMessage('joinRoom')
  async handleJoinRoom(
    @MessageBody() data: JoinRoomDto,
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    const user = client.user; // User info from JWT guard
    const roomId = data.roomId;

    // Join the room
    await client.join(roomId);

    // Store user info
    this.connectedUsers.set(client.id, {
      userId: user.id,
      username: user.username,
    });

    // Notify others in the room
    client.to(roomId).emit('userJoined', {
      userId: user.id,
      username: user.username,
      roomId,
    });

    // Send confirmation to the joining user
    client.emit('roomJoined', {
      roomId,
      message: `Joined room: ${roomId}`,
    });

    console.log(`User ${user.username} joined room: ${roomId}`);
  }

  @UseGuards(WsJwtAuthGuard)
  @SubscribeMessage('leaveRoom')
  async handleLeaveRoom(
    @MessageBody() data: JoinRoomDto,
    @ConnectedSocket() client: Socket,
  ) {
    const user = (client as any).user;
    const roomId = data.roomId;

    await client.leave(roomId);

    // Notify others in the room
    client.to(roomId).emit('userLeft', {
      userId: user.id,
      username: user.username,
      roomId,
    });

    console.log(`User ${user.username} left room: ${roomId}`);
  }

  @UseGuards(WsJwtAuthGuard)
  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @MessageBody() data: SendMessageDto,
    @ConnectedSocket() client: Socket,
  ) {
    const user = (client as any).user;
    const { content, roomId } = data;

    const message: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9), // Simple ID generation
      content,
      senderId: user.id,
      senderName: user.username,
      roomId,
      timestamp: new Date(),
    };

    // Broadcast the message to all users in the room
    this.server.to(roomId).emit('newMessage', message);

    console.log(
      `Message sent in room ${roomId} by ${user.username}: ${content}`,
    );
  }

  @UseGuards(WsJwtAuthGuard)
  @SubscribeMessage('user-typing')
  async handleTyping(
    @MessageBody() data: { chatId: string; isTyping: boolean },
    @ConnectedSocket() client: Socket,
  ) {
    const { chatId, isTyping } = data;

    await client.join(chatId);
    // get user from connected users
    // Notify others in the room about typing status
    this.server.to(chatId).emit('user-typing', {
      userId: client.id,
      username: 'Guest',
      isTyping,
      chatId,
    });
  }

  @UseGuards(WsJwtAuthGuard)
  @SubscribeMessage('getOnlineUsers')
  async handleGetOnlineUsers(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { roomId } = data;

    // Get all sockets in the room
    const roomSockets = await this.server.in(roomId).fetchSockets();
    const onlineUsers = roomSockets
      .map((socket) => {
        const userInfo = this.connectedUsers.get(socket.id);
        return userInfo
          ? {
              userId: userInfo.userId,
              username: userInfo.username,
            }
          : null;
      })
      .filter(Boolean);

    client.emit('onlineUsers', onlineUsers);
  }
}
