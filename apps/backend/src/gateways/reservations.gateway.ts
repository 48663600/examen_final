import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ namespace: '/reservations', cors: { origin: '*' } })
export class ReservationsGateway {
  @WebSocketServer()
  server!: Server;

  emitReservationCreated(payload: any) {
    this.server.emit('reservation.created', payload);
  }

  emitReservationUpdated(payload: any) {
    this.server.emit('reservation.updated', payload);
  }

  emitReservationCancelled(payload: any) {
    this.server.emit('reservation.cancelled', payload);
  }

  emitTableUpdated(payload: any) {
    this.server.emit('table.updated', payload);
  }
}
