const WebSocket = require('ws');

const PORT = 8082;
const wss = new WebSocket.Server({ port: PORT });
console.log(`Caro Mobi Same-Wi-Fi Multiplayer Server listening on port ${PORT}`);

const rooms = new Map();

wss.on('connection', (ws) => {
  let currentRoomCode = null;
  let currentRole = null;

  ws.on('message', (message) => {
    try {
      // Convert Buffer/String to string safely
      const messageString = message.toString();
      const data = JSON.parse(messageString);
      const { type, payload } = data;

      console.log(`[MSG RECEIVED] Room: ${currentRoomCode} | Role: ${currentRole} | Type: ${type}`);

      if (type === 'create') {
        // Generate unique 4 digit room code
        let code;
        do {
          code = Math.floor(1000 + Math.random() * 9000).toString();
        } while (rooms.has(code));

        rooms.set(code, {
          host: ws,
          guest: null,
          hostName: payload.playerName || 'Chủ Phòng',
          hostElement: payload.playerElement || 'FIRE',
          guestName: '',
          guestElement: '',
          boardSize: payload.boardSize || 15,
          rule: payload.rule || 'standard'
        });

        currentRoomCode = code;
        currentRole = 'host';

        ws.send(JSON.stringify({
          type: 'created',
          payload: {
            code,
            boardSize: payload.boardSize,
            rule: payload.rule
          }
        }));
        console.log(`[ROOM CREATED] Code: ${code} | Host: ${payload.playerName}`);
      }
      
      else if (type === 'join') {
        const code = payload.code;
        const room = rooms.get(code);

        if (!room) {
          ws.send(JSON.stringify({ type: 'error', payload: 'Không tìm thấy phòng!' }));
          return;
        }

        if (room.guest) {
          ws.send(JSON.stringify({ type: 'error', payload: 'Phòng đã đầy!' }));
          return;
        }

        room.guest = ws;
        room.guestName = payload.playerName || 'Khách';
        room.guestElement = payload.playerElement || 'WATER';

        currentRoomCode = code;
        currentRole = 'guest';

        // Notify Host
        room.host.send(JSON.stringify({
          type: 'joined',
          payload: {
            opponentName: room.guestName,
            opponentElement: room.guestElement,
            role: 'host'
          }
        }));

        // Notify Guest
        ws.send(JSON.stringify({
          type: 'joined',
          payload: {
            opponentName: room.hostName,
            opponentElement: room.hostElement,
            role: 'guest',
            boardSize: room.boardSize,
            rule: room.rule
          }
        }));

        console.log(`[ROOM JOINED] Code: ${code} | Guest: ${room.guestName}`);
      }

      else if (type === 'move' || type === 'undo' || type === 'restart') {
        const room = rooms.get(currentRoomCode);
        if (room) {
          const opponent = currentRole === 'host' ? room.guest : room.host;
          if (opponent) {
            console.log(`[RELAY] Relaying ${type} from ${currentRole} to ${currentRole === 'host' ? 'guest' : 'host'}`);
            opponent.send(JSON.stringify({ type, payload }));
          } else {
            console.log(`[RELAY FAILED] No opponent connected in room ${currentRoomCode}`);
          }
        } else {
          console.log(`[RELAY FAILED] Room ${currentRoomCode} not found`);
        }
      }
    } catch (e) {
      console.error('[SERVER ERROR] Message error:', e);
    }
  });

  ws.on('close', () => {
    if (currentRoomCode) {
      const room = rooms.get(currentRoomCode);
      if (room) {
        const opponent = currentRole === 'host' ? room.guest : room.host;
        if (opponent) {
          opponent.send(JSON.stringify({ type: 'opponent_left' }));
        }
        rooms.delete(currentRoomCode);
        console.log(`[ROOM CLOSED] Code: ${currentRoomCode} (Player disconnected)`);
      }
    }
  });
});
