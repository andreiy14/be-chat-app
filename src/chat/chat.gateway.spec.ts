import { Test, TestingModule } from '@nestjs/testing';
import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';
import { Server, Socket } from 'socket.io';
import { WsJwtAuthGuard } from './guards/ws-jwt-auth.guard';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';

describe('ChatGateway', () => {
  let gateway: ChatGateway;
  let chatService: ChatService;
  let mockServer: Partial<Server>;
  let mockSocket: Partial<Socket>;

  beforeEach(async () => {
    const mockChatService = {
      // Add mock methods as needed
    };

    const mockJwtService = {
      verifyAsync: jest.fn(),
    };

    const mockUsersService = {
      findById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatGateway,
        {
          provide: ChatService,
          useValue: mockChatService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    })
      .overrideGuard(WsJwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    gateway = module.get<ChatGateway>(ChatGateway);
    chatService = module.get<ChatService>(ChatService);

    // Mock the WebSocket server
    mockServer = {
      to: jest.fn().mockReturnThis(),
      emit: jest.fn(),
      in: jest.fn().mockReturnThis(),
      fetchSockets: jest.fn(),
    };
    gateway.server = mockServer as Server;

    // Mock socket
    mockSocket = {
      id: 'test-socket-id',
      join: jest.fn(),
      leave: jest.fn(),
      emit: jest.fn(),
      to: jest.fn().mockReturnThis(),
      broadcast: {
        emit: jest.fn(),
      },
      handshake: {
        auth: {},
        headers: {},
      },
    };
  });

  describe('handleConnection', () => {
    it('should log when client connects', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      gateway.handleConnection(mockSocket as Socket);

      expect(consoleSpy).toHaveBeenCalledWith(
        'Client connected: test-socket-id',
      );
      consoleSpy.mockRestore();
    });
  });

  describe('handleDisconnect', () => {
    it('should handle client disconnection', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      // Add a user to connectedUsers first
      (gateway as any).connectedUsers.set('test-socket-id', {
        userId: 'user-1',
        username: 'testuser',
      });

      gateway.handleDisconnect(mockSocket as Socket);

      expect(consoleSpy).toHaveBeenCalledWith(
        'Client disconnected: test-socket-id',
      );
      expect((gateway as any).connectedUsers.has('test-socket-id')).toBe(false);
      consoleSpy.mockRestore();
    });
  });

  describe('handleJoinRoom', () => {
    it('should allow user to join room', async () => {
      const mockAuthenticatedSocket = {
        ...mockSocket,
        user: { id: 'user-1', username: 'testuser' },
        join: jest.fn(),
        emit: jest.fn(),
        to: jest.fn().mockReturnThis(),
      };

      const joinRoomData = { roomId: 'room-1' };

      await gateway.handleJoinRoom(
        joinRoomData,
        mockAuthenticatedSocket as any,
      );

      expect(mockAuthenticatedSocket.join).toHaveBeenCalledWith('room-1');
      expect(mockAuthenticatedSocket.emit).toHaveBeenCalledWith('roomJoined', {
        roomId: 'room-1',
        message: 'Joined room: room-1',
      });
      expect((gateway as any).connectedUsers.get('test-socket-id')).toEqual({
        userId: 'user-1',
        username: 'testuser',
      });
    });
  });

  describe('handleSendMessage', () => {
    it('should broadcast message to room', async () => {
      const mockAuthenticatedSocket = {
        ...mockSocket,
        user: { id: 'user-1', username: 'testuser' },
      };

      const messageData = {
        content: 'Hello world!',
        roomId: 'room-1',
      };

      await gateway.handleSendMessage(
        messageData,
        mockAuthenticatedSocket as any,
      );

      expect(mockServer.to).toHaveBeenCalledWith('room-1');
      expect(mockServer.emit).toHaveBeenCalledWith(
        'newMessage',
        expect.objectContaining({
          content: 'Hello world!',
          senderId: 'user-1',
          senderName: 'testuser',
          roomId: 'room-1',
        }),
      );
    });
  });
});
