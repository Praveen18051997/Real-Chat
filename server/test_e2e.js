import io from 'socket.io-client';
import axios from 'axios';

const BASE_URL = 'http://localhost:5000';

async function runTests() {
  console.log('--- Starting Comprehensive Chat App Verification Tests ---');

  // 1. Health check
  const healthRes = await axios.get(`${BASE_URL}/api/health`);
  console.log('✔ Health Check:', healthRes.data);

  // 2. Auth Login (Sarah Connor)
  const loginRes1 = await axios.post(`${BASE_URL}/api/auth/login`, {
    email: 'sarah@example.com',
    password: 'password123'
  });
  const sarah = loginRes1.data.user;
  const sarahToken = loginRes1.data.token;
  console.log(`✔ Authenticated Sarah Connor (${sarah.id})`);

  // 3. Auth Login (Alex Rivera)
  const loginRes2 = await axios.post(`${BASE_URL}/api/auth/login`, {
    email: 'alex@example.com',
    password: 'password123'
  });
  const alex = loginRes2.data.user;
  const alexToken = loginRes2.data.token;
  console.log(`✔ Authenticated Alex Rivera (${alex.id})`);

  // 4. Fetch Conversations for Sarah
  const convsRes = await axios.get(`${BASE_URL}/api/conversations`, {
    headers: { Authorization: `Bearer ${sarahToken}` }
  });
  console.log(`✔ Retrieved ${convsRes.data.conversations.length} conversations for Sarah`);
  const directConv = convsRes.data.conversations.find(c => c.type === 'direct');
  console.log(`✔ Direct conversation selected: ${directConv.id} (${directConv.name})`);

  // 5. Connect WebSockets for both Sarah and Alex
  const socketSarah = io(BASE_URL, {
    auth: { token: sarahToken, userId: sarah.id },
    transports: ['websocket']
  });

  const socketAlex = io(BASE_URL, {
    auth: { token: alexToken, userId: alex.id },
    transports: ['websocket']
  });

  await Promise.all([
    new Promise(res => socketSarah.on('connect', res)),
    new Promise(res => socketAlex.on('connect', res))
  ]);
  console.log('✔ Both Sarah and Alex connected to WebSocket server');

  // Join direct conversation room
  socketSarah.emit('conversation:join', { conversationId: directConv.id });
  socketAlex.emit('conversation:join', { conversationId: directConv.id });

  // 6. Test Typing Indicator in real-time
  const typingPromise = new Promise(resolve => {
    socketAlex.on('typing:status', data => {
      if (data.isTyping && data.userId === sarah.id) {
        console.log(`✔ Real-time Typing Event Received by Alex: "${data.userName} is typing..."`);
        resolve(data);
      }
    });
  });

  socketSarah.emit('typing:start', { conversationId: directConv.id });
  await typingPromise;

  // Stop typing
  socketSarah.emit('typing:stop', { conversationId: directConv.id });

  // 7. Test Real-time Messaging & Optimistic Acknowledgment
  const tempId = `temp-test-${Date.now()}`;
  const testContent = 'Real-time WebSocket test message with instant delivery & acks!';

  const messagePromise = new Promise(resolve => {
    socketAlex.on('message:new', data => {
      if (data.message.content === testContent) {
        console.log('✔ Real-time message received by Alex via WebSocket:', data.message.content);
        resolve(data.message);
      }
    });
  });

  const ackPromise = new Promise(resolve => {
    socketSarah.emit('message:send', {
      conversationId: directConv.id,
      content: testContent,
      type: 'text',
      tempId
    }, ack => {
      console.log('✔ Optimistic Message Acknowledged to Sarah:', ack.message.id, 'reconciling tempId:', ack.tempId);
      resolve(ack.message);
    });
  });

  const [sentMsg, receivedMsg] = await Promise.all([ackPromise, messagePromise]);

  // 8. Test Emoji Reaction in Real Time
  const reactionPromise = new Promise(resolve => {
    socketSarah.on('message:reaction_updated', data => {
      if (data.message.id === receivedMsg.id && data.message.reactions['🔥']) {
        console.log('✔ Real-time Reaction updated live on Sarah client: 🔥 count =', data.message.reactions['🔥'].length);
        resolve(data.message);
      }
    });
  });

  socketAlex.emit('message:react', { messageId: receivedMsg.id, emoji: '🔥' });
  await reactionPromise;

  // 9. Test Edit Message in Real Time
  const editPromise = new Promise(resolve => {
    socketAlex.on('message:updated', data => {
      if (data.message.id === sentMsg.id) {
        console.log('✔ Real-time Edit received by Alex:', data.message.content, 'isEdited:', data.message.isEdited);
        resolve(data.message);
      }
    });
  });

  socketSarah.emit('message:edit', {
    messageId: sentMsg.id,
    content: 'Real-time WebSocket test message [EDITED SUCCESSFULLY]'
  });
  await editPromise;

  // 10. Test Read Receipt in Real Time
  const readReceiptPromise = new Promise(resolve => {
    socketSarah.on('message:read_receipt', data => {
      if (data.conversationId === directConv.id && data.userId === alex.id) {
        console.log('✔ Read receipt received by Sarah: Double ticks turn blue for Alex reading messages!');
        resolve(data);
      }
    });
  });

  socketAlex.emit('message:read', { conversationId: directConv.id });
  await readReceiptPromise;

  // 11. Test Message Pagination (Cursor-based)
  const page1 = await axios.get(`${BASE_URL}/api/conversations/${directConv.id}/messages?limit=5`, {
    headers: { Authorization: `Bearer ${sarahToken}` }
  });
  console.log(`✔ Message Pagination Page 1: retrieved ${page1.data.messages.length} messages, hasMore: ${page1.data.hasMore}`);

  const page2 = await axios.get(`${BASE_URL}/api/conversations/${directConv.id}/messages?limit=5&before=${page1.data.oldestTimestamp}`, {
    headers: { Authorization: `Bearer ${sarahToken}` }
  });
  console.log(`✔ Message Pagination Page 2: retrieved ${page2.data.messages.length} older messages, hasMore: ${page2.data.hasMore}`);

  // 12. Test Message Search with Debounced Endpoint
  const searchRes = await axios.get(`${BASE_URL}/api/search?q=WebSocket`, {
    headers: { Authorization: `Bearer ${sarahToken}` }
  });
  console.log(`✔ Search for "WebSocket": found ${searchRes.data.results.length} matching messages`);

  // Disconnect sockets cleanly
  socketSarah.disconnect();
  socketAlex.disconnect();

  console.log('🎉 ALL INTEGRATION & REAL-TIME WEBSOCKET TESTS PASSED SUCCESSFULLY! 🎉');
  process.exit(0);
}

runTests().catch(err => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
