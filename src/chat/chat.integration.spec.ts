import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { ChatGateway } from './chat.gateway';
import { ChatModule } from './chat.module';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { ConfigModule } from '@nestjs/config';
import { io } from 'socket.io-client';

describe('ChatGateway Integration', () => {
  let app: INestApplication | null = null;
  let clientSocket: any = null;
  let jwtToken: string;

  beforeAll(async () => {
    try {
      const moduleFixture: TestingModule = await Test.createTestingModule({
        imports: [ConfigModule.forRoot(), ChatModule, AuthModule, UsersModule],
      }).compile();

      app = moduleFixture.createNestApplication();
      app.useWebSocketAdapter(new IoAdapter(app));

      await app.listen(0); // Use random port
      const port = app.getHttpServer().address().port;

      // Get JWT token (you'll need to implement this based on your auth setup)
      jwtToken = await getJwtToken(port);

      // Connect client with error handling
      try {
        clientSocket = io(`http://localhost:${port}/chat`, {
          auth: {
            token: jwtToken,
          },
          timeout: 5000, // Add timeout
        });

        // Wait for connection or timeout
        await new Promise<void>((resolve, reject) => {
          const timeout = setTimeout(() => {
            reject(new Error('Socket connection timeout'));
          }, 5000);

          clientSocket!.on('connect', () => {
            clearTimeout(timeout);
            resolve();
          });

          clientSocket!.on('connect_error', (error) => {
            clearTimeout(timeout);
            reject(error);
          });
        });
      } catch (error) {
        console.error('Failed to connect socket:', error);
        clientSocket = null;
      }
    } catch (error) {
      console.error('Failed to create test module:', error);
      app = null;
    }
  });

  afterAll(async () => {
    if (clientSocket) {
      clientSocket.close();
    }
    if (app) {
      await app.close();
    }
  });

  it('should connect to chat namespace', (done) => {
    if (!app || !clientSocket) {
      done(new Error('App or socket not initialized'));
      return;
    }

    clientSocket.on('connect', () => {
      expect(clientSocket!.connected).toBe(true);
      done();
    });
  });

  it('should join room successfully', (done) => {
    if (!app || !clientSocket) {
      done(new Error('App or socket not initialized'));
      return;
    }

    const roomId = 'test-room';

    clientSocket.emit('joinRoom', { roomId });

    clientSocket.on('roomJoined', (data) => {
      expect(data.roomId).toBe(roomId);
      expect(data.message).toBe(`Joined room: ${roomId}`);
      done();
    });
  });

  it('should send and receive messages', (done) => {
    if (!app || !clientSocket) {
      done(new Error('App or socket not initialized'));
      return;
    }

    const roomId = 'test-room';
    const message = 'Hello, world!';

    clientSocket.emit('joinRoom', { roomId });

    clientSocket.on('roomJoined', () => {
      clientSocket!.emit('sendMessage', { content: message, roomId });
    });

    clientSocket.on('newMessage', (receivedMessage) => {
      expect(receivedMessage.content).toBe(message);
      expect(receivedMessage.roomId).toBe(roomId);
      done();
    });
  });

  it('should handle typing indicators', (done) => {
    if (!app || !clientSocket) {
      done(new Error('App or socket not initialized'));
      return;
    }

    const roomId = 'test-room';

    clientSocket.emit('joinRoom', { roomId });

    clientSocket.on('roomJoined', () => {
      clientSocket!.emit('typing', { roomId, isTyping: true });
    });

    clientSocket.on('userTyping', (data) => {
      expect(data.isTyping).toBe(true);
      expect(data.roomId).toBe(roomId);
      done();
    });
  });

  async function getJwtToken(port: number): Promise<string> {
    // Implement based on your authentication setup
    // This might involve making a POST request to your auth endpoint
    return 'mock-jwt-token';
  }
});
