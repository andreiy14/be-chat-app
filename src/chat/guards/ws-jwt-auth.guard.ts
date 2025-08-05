import { CanActivate, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { UsersService } from '../../users/users.service';

@Injectable()
export class WsJwtAuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private usersService: UsersService,
  ) {}

  async canActivate(context: any): Promise<boolean> {
    try {
      const client: Socket = context.switchToWs().getClient();
      const token = this.extractTokenFromHeader(client);

      if (!token) {
        throw new WsException('Unauthorized - No token provided');
      }

      const payload = await this.jwtService.verifyAsync(token);
      const user = await this.usersService.findById(payload.sub);

      if (!user) {
        throw new WsException('Unauthorized - User not found');
      }

      // Attach user to the socket for later use
      (client as any).user = user;

      return true;
    } catch (error) {
      throw new WsException('Unauthorized - Invalid token');
    }
  }

  private extractTokenFromHeader(client: Socket): string | undefined {
    console.log('client', client.handshake);
    console.log('Handshake auth:', client.handshake.auth);
    console.log('Handshake headers:', client.handshake.headers);

    // Try multiple sources for the token
    let auth: string | undefined = undefined;

    // Check auth.token first
    if (client.handshake.auth?.token) {
      auth = String(client.handshake.auth.token);
    }

    // Check headers.authorization if no auth token
    if (!auth && client.handshake.headers?.authorization) {
      auth = String(client.handshake.headers.authorization);
    }

    // Also check for token in query parameters (fallback)
    if (!auth && client.handshake.query?.token) {
      auth = String(client.handshake.query.token);
    }

    console.log('Extracted auth:', auth);

    if (!auth) {
      console.log('No auth token found in handshake');
      console.log('Available auth sources:');
      console.log('- auth.token:', client.handshake.auth?.token);
      console.log(
        '- headers.authorization:',
        client.handshake.headers?.authorization,
      );
      console.log('- query.token:', client.handshake.query?.token);
      return undefined;
    }

    if (auth.startsWith('Bearer ')) {
      const token = auth.substring(7);
      console.log('Extracted Bearer token:', token);
      return token;
    }

    console.log('Returning auth as token:', auth);
    return auth;
  }
}
