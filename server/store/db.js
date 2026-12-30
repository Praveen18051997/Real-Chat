import { v4 as uuidv4 } from 'uuid';

// In-memory data store with realistic seed data
class Database {
  constructor() {
    this.users = [
      {
        id: 'user-admin',
        name: 'Demo Admin',
        email: 'admin@example.com',
        password: 'password123',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        bio: 'E-Talk System Administrator ⚡',
        role: 'admin',
        status: 'offline',
        lastSeen: new Date().toISOString()
      },
      {
        id: 'user-1',
        name: 'Suriya Sivakumar',
        email: 'suriya@example.com',
        aliases: ['sarah@example.com'],
        password: 'password123',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
        bio: 'Product Designer & Creative Lead 🎨',
        status: 'offline',
        lastSeen: new Date().toISOString()
      },
      {
        id: 'user-2',
        name: 'Joseph Vijay',
        email: 'vijay@example.com',
        aliases: ['alex@example.com'],
        password: 'password123',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
        bio: 'Senior Core Systems Engineer ⚛️',
        status: 'offline',
        lastSeen: new Date().toISOString()
      },
      {
        id: 'user-3',
        name: 'Vikram',
        email: 'vikram@example.com',
        aliases: ['elena@example.com'],
        password: 'password123',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
        bio: 'Operations & Security Lead 🚀',
        status: 'offline',
        lastSeen: new Date(Date.now() - 25 * 60 * 1000).toISOString()
      },
      {
        id: 'user-4',
        name: 'Aishwarya',
        email: 'aishwarya@example.com',
        aliases: ['marcus@example.com'],
        password: 'password123',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        bio: 'Cloud Architect & Data Strategist 🛠️',
        status: 'offline',
        lastSeen: new Date().toISOString()
      },
      {
        id: 'user-5',
        name: 'Ramika Sen',
        email: 'ramika@example.com',
        aliases: ['priya@example.com'],
        password: 'password123',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
        bio: 'Strategic Director & Policy Lead ⚖️',
        status: 'offline',
        lastSeen: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
      }
    ];

    const now = Date.now();
    const oneHour = 3600 * 1000;
    const oneDay = 24 * oneHour;

    this.conversations = [
      {
        id: 'conv-1',
        type: 'direct', // 'direct' | 'group'
        name: null,
        avatar: null,
        participants: ['user-1', 'user-2'],
        adminId: null,
        createdAt: new Date(now - 3 * oneDay).toISOString(),
        updatedAt: new Date(now - 15 * 60 * 1000).toISOString(),
        lastReadTimestamps: {
          'user-1': new Date(now - 10 * 60 * 1000).toISOString(),
          'user-2': new Date(now - 20 * 60 * 1000).toISOString()
        }
      },
      {
        id: 'conv-2',
        type: 'group',
        name: '🚀 Product & Engineering Sync',
        avatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150',
        description: 'Daily coordination, sprints, and release updates.',
        participants: ['user-admin', 'user-1', 'user-2', 'user-3', 'user-4'],
        adminId: 'user-3',
        createdAt: new Date(now - 7 * oneDay).toISOString(),
        updatedAt: new Date(now - 5 * 60 * 1000).toISOString(),
        lastReadTimestamps: {
          'user-admin': new Date(now - 30 * 60 * 1000).toISOString(),
          'user-1': new Date(now - 30 * 60 * 1000).toISOString(),
          'user-2': new Date(now - 2 * 60 * 1000).toISOString(),
          'user-3': new Date(now - 60 * 60 * 1000).toISOString(),
          'user-4': new Date(now - 5 * 60 * 1000).toISOString()
        }
      },
      {
        id: 'conv-3',
        type: 'direct',
        name: null,
        avatar: null,
        participants: ['user-1', 'user-4'],
        adminId: null,
        createdAt: new Date(now - 2 * oneDay).toISOString(),
        updatedAt: new Date(now - 2 * oneHour).toISOString(),
        lastReadTimestamps: {
          'user-1': new Date(now - 2 * oneHour).toISOString(),
          'user-4': new Date(now - 2 * oneHour).toISOString()
        }
      },
      {
        id: 'conv-4',
        type: 'group',
        name: '⚡ Frontend Wizards',
        avatar: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=150',
        description: 'Tailwind, React components, animations and UI perfection.',
        participants: ['user-admin', 'user-1', 'user-2', 'user-5'],
        adminId: 'user-2',
        createdAt: new Date(now - 5 * oneDay).toISOString(),
        updatedAt: new Date(now - 45 * 60 * 1000).toISOString(),
        lastReadTimestamps: {
          'user-1': new Date(now - 1 * oneDay).toISOString(),
          'user-2': new Date(now - 40 * 60 * 1000).toISOString(),
          'user-5': new Date(now - 2 * oneDay).toISOString()
        }
      },
      {
        id: 'conv-5',
        type: 'direct',
        name: null,
        avatar: null,
        participants: ['user-admin', 'user-1'],
        adminId: null,
        createdAt: new Date(now - 1 * oneDay).toISOString(),
        updatedAt: new Date(now - 25 * 60 * 1000).toISOString(),
        lastReadTimestamps: {
          'user-admin': new Date(now - 10 * 60 * 1000).toISOString(),
          'user-1': new Date(now - 20 * 60 * 1000).toISOString()
        }
      },
      {
        id: 'conv-6',
        type: 'direct',
        name: null,
        avatar: null,
        participants: ['user-admin', 'user-2'],
        adminId: null,
        createdAt: new Date(now - 2 * oneDay).toISOString(),
        updatedAt: new Date(now - 50 * 60 * 1000).toISOString(),
        lastReadTimestamps: {
          'user-admin': new Date(now - 40 * 60 * 1000).toISOString(),
          'user-2': new Date(now - 45 * 60 * 1000).toISOString()
        }
      }
    ];

    this.messages = [
      // conv-1 messages (Suriya & Vijay)
      {
        id: 'msg-101',
        conversationId: 'conv-1',
        senderId: 'user-1',
        content: 'Hey Vijay! Did you have a chance to look at the new chat UI mockup?',
        type: 'text',
        attachments: [],
        replyTo: null,
        reactions: { '👍': ['user-2'] },
        status: 'read',
        readBy: ['user-1', 'user-2'],
        createdAt: new Date(now - 2 * oneHour).toISOString(),
        isEdited: false
      },
      {
        id: 'msg-102',
        conversationId: 'conv-1',
        senderId: 'user-2',
        content: 'Yes! The dark mode theme with glassmorphism looks incredible. The glow accents on unread badges really make it pop.',
        type: 'text',
        attachments: [],
        replyTo: 'msg-101',
        reactions: { '❤️': ['user-1'], '🔥': ['user-1'] },
        status: 'read',
        readBy: ['user-1', 'user-2'],
        createdAt: new Date(now - 1.8 * oneHour).toISOString(),
        isEdited: false
      },
      {
        id: 'msg-103',
        conversationId: 'conv-1',
        senderId: 'user-1',
        content: 'Check out the new design system file I exported:',
        type: 'file',
        attachments: [
          {
            id: 'att-1',
            name: 'design-tokens-v2.pdf',
            size: 2450000,
            type: 'application/pdf',
            url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
          }
        ],
        replyTo: null,
        reactions: {},
        status: 'read',
        readBy: ['user-1', 'user-2'],
        createdAt: new Date(now - 1.2 * oneHour).toISOString(),
        isEdited: false
      },
      {
        id: 'msg-104',
        conversationId: 'conv-1',
        senderId: 'user-2',
        content: 'Downloading now. Also here is a preview of the animated typing indicator I just finished coding:',
        type: 'image',
        attachments: [
          {
            id: 'att-2',
            name: 'typing-demo.jpg',
            size: 482000,
            type: 'image/jpeg',
            url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800'
          }
        ],
        replyTo: null,
        reactions: { '😮': ['user-1'], '🔥': ['user-1'] },
        status: 'read',
        readBy: ['user-1', 'user-2'],
        createdAt: new Date(now - 45 * 60 * 1000).toISOString(),
        isEdited: false
      },
      {
        id: 'msg-105',
        conversationId: 'conv-1',
        senderId: 'user-2',
        content: 'Are we ready to test WebSocket reconnection and message queues?',
        type: 'text',
        attachments: [],
        replyTo: null,
        reactions: {},
        status: 'delivered',
        readBy: ['user-2'],
        createdAt: new Date(now - 15 * 60 * 1000).toISOString(),
        isEdited: false
      },

      // conv-2 messages (Product & Engineering Group)
      {
        id: 'msg-201',
        conversationId: 'conv-2',
        senderId: 'user-3',
        content: 'Good morning everyone! Quick sync on today’s goals: WebSocket deployment & optimistic updates testing.',
        type: 'text',
        attachments: [],
        replyTo: null,
        reactions: { '👍': ['user-1', 'user-2', 'user-4'] },
        status: 'read',
        readBy: ['user-3', 'user-1', 'user-2', 'user-4'],
        createdAt: new Date(now - 3 * oneHour).toISOString(),
        isEdited: false
      },
      {
        id: 'msg-202',
        conversationId: 'conv-2',
        senderId: 'user-4',
        content: 'Backend REST endpoints and WebSocket events are ready. We support cursor-based pagination and message acks.',
        type: 'text',
        attachments: [],
        replyTo: null,
        reactions: { '🚀': ['user-2', 'user-3'] },
        status: 'read',
        readBy: ['user-4', 'user-2'],
        createdAt: new Date(now - 2.5 * oneHour).toISOString(),
        isEdited: false
      },
      {
        id: 'msg-203',
        conversationId: 'conv-2',
        senderId: 'user-1',
        content: 'Awesome Aishwarya! I will verify the optimistic dispatch and error retry actions.',
        type: 'text',
        attachments: [],
        replyTo: 'msg-202',
        reactions: {},
        status: 'read',
        readBy: ['user-1', 'user-2'],
        createdAt: new Date(now - 1 * oneHour).toISOString(),
        isEdited: false
      },
      {
        id: 'msg-204',
        conversationId: 'conv-2',
        senderId: 'user-4',
        content: 'Team, please test sending files up to 10MB to verify the upload progress indicator.',
        type: 'text',
        attachments: [],
        replyTo: null,
        reactions: { '👌': ['user-2'] },
        status: 'delivered',
        readBy: ['user-4', 'user-2'],
        createdAt: new Date(now - 5 * 60 * 1000).toISOString(),
        isEdited: false
      },

      // conv-3 messages (Suriya & Aishwarya)
      {
        id: 'msg-301',
        conversationId: 'conv-3',
        senderId: 'user-4',
        content: 'Hey Suriya, here is the architecture overview diagram for our real-time message broker:',
        type: 'image',
        attachments: [
          {
            id: 'att-3',
            name: 'architecture.jpg',
            size: 612000,
            type: 'image/jpeg',
            url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800'
          }
        ],
        replyTo: null,
        reactions: { '🔥': ['user-1'] },
        status: 'read',
        readBy: ['user-4', 'user-1'],
        createdAt: new Date(now - 3 * oneHour).toISOString(),
        isEdited: false
      },
      {
        id: 'msg-302',
        conversationId: 'conv-3',
        senderId: 'user-1',
        content: 'Looks very clean! The heartbeat ping-pong will keep client presence accurate.',
        type: 'text',
        attachments: [],
        replyTo: 'msg-301',
        reactions: { '👍': ['user-4'] },
        status: 'read',
        readBy: ['user-1', 'user-4'],
        createdAt: new Date(now - 2 * oneHour).toISOString(),
        isEdited: true
      },

      // conv-4 messages (Frontend Wizards)
      {
        id: 'msg-401',
        conversationId: 'conv-4',
        senderId: 'user-2',
        content: 'Welcome to Frontend Wizards! Let’s share our favorite Tailwind CSS micro-animations here.',
        type: 'text',
        attachments: [],
        replyTo: null,
        reactions: { '🎉': ['user-1', 'user-5'] },
        status: 'delivered',
        readBy: ['user-2'],
        createdAt: new Date(now - 2 * oneDay).toISOString(),
        isEdited: false
      },
      {
        id: 'msg-402',
        conversationId: 'conv-4',
        senderId: 'user-2',
        content: 'I added bouncy typing indicators and smooth auto-scroll when new messages arrive!',
        type: 'text',
        attachments: [],
        replyTo: null,
        reactions: { '❤️': ['user-1'] },
        status: 'delivered',
        readBy: ['user-2'],
        createdAt: new Date(now - 45 * 60 * 1000).toISOString(),
        isEdited: false
      },

      // conv-5 messages (Admin & Suriya)
      {
        id: 'msg-501',
        conversationId: 'conv-5',
        senderId: 'user-admin',
        content: 'Hey Suriya! Did you push the latest UI component updates for the real-time chat?',
        type: 'text',
        attachments: [],
        replyTo: null,
        reactions: { '👍': ['user-1'] },
        status: 'read',
        readBy: ['user-admin', 'user-1'],
        createdAt: new Date(now - 1 * oneHour).toISOString(),
        isEdited: false
      },
      {
        id: 'msg-502',
        conversationId: 'conv-5',
        senderId: 'user-1',
        content: 'Yes! The responsive Bento layout and typography feel super crisp. Ready for production testing.',
        type: 'text',
        attachments: [],
        replyTo: 'msg-501',
        reactions: { '🔥': ['user-admin'] },
        status: 'read',
        readBy: ['user-admin', 'user-1'],
        createdAt: new Date(now - 25 * 60 * 1000).toISOString(),
        isEdited: false
      },

      // conv-6 messages (Admin & Vijay)
      {
        id: 'msg-601',
        conversationId: 'conv-6',
        senderId: 'user-2',
        content: 'Hi Admin, WebSocket latency check is averaging under 15ms locally. Auto-reconnect queues are resilient.',
        type: 'text',
        attachments: [],
        replyTo: null,
        reactions: { '🚀': ['user-admin'] },
        status: 'read',
        readBy: ['user-admin', 'user-2'],
        createdAt: new Date(now - 2 * oneHour).toISOString(),
        isEdited: false
      },
      {
        id: 'msg-602',
        conversationId: 'conv-6',
        senderId: 'user-admin',
        content: 'Awesome metrics! The optimistic update flow feels instantaneous. Let’s keep monitoring.',
        type: 'text',
        attachments: [],
        replyTo: 'msg-601',
        reactions: { '👌': ['user-2'] },
        status: 'read',
        readBy: ['user-admin', 'user-2'],
        createdAt: new Date(now - 50 * 60 * 1000).toISOString(),
        isEdited: false
      }
    ];

    // Seed more history for conv-1 so pagination can be tested easily
    for (let i = 20; i >= 1; i--) {
      this.messages.unshift({
        id: `hist-${i}`,
        conversationId: 'conv-1',
        senderId: i % 2 === 0 ? 'user-1' : 'user-2',
        content: `Historical archive message #${i}: Discussing sprint requirement specifications and UI wireframes.`,
        type: 'text',
        attachments: [],
        replyTo: null,
        reactions: i % 5 === 0 ? { '👍': ['user-1', 'user-2'] } : {},
        status: 'read',
        readBy: ['user-1', 'user-2'],
        createdAt: new Date(now - 4 * oneDay - i * 3600000).toISOString(),
        isEdited: false
      });
    }
  }

  // --- Users ---
  getAiUser() {
    return {
      id: 'user-ai',
      name: 'E-Talk AI',
      email: 'ai@etalk.local',
      avatar: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=ETalkAI&backgroundColor=0d9488',
      bio: 'Context-aware AI Assistant with tool calling & evaluations ✨',
      role: 'ai',
      status: 'online',
      lastSeen: new Date().toISOString()
    };
  }

  getAllUsers() {
    return this.users.map(({ password, ...user }) => user);
  }

  getUser(id) {
    if (id === 'user-ai') return this.getAiUser();
    const user = this.users.find((u) => u.id === id);
    if (!user) return null;
    const { password, ...safeUser } = user;
    return safeUser;
  }

  getUserByEmail(email) {
    if (!email) return null;
    const clean = email.toLowerCase().trim();
    return this.users.find((u) => 
      u.email.toLowerCase() === clean || 
      (u.aliases && u.aliases.some(a => a.toLowerCase() === clean))
    );
  }

  createUser({ name, email, password, avatar, bio }) {
    const newUser = {
      id: `user-${uuidv4().slice(0, 8)}`,
      name,
      email,
      password,
      avatar: avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`,
      bio: bio || 'Hey there! I am using Chat App.',
      status: 'online',
      lastSeen: new Date().toISOString()
    };
    this.users.push(newUser);

    // Auto-enroll new users into default team channels
    const defaultGroupIds = ['conv-2', 'conv-4'];
    defaultGroupIds.forEach((convId) => {
      const conv = this.conversations.find((c) => c.id === convId);
      if (conv && !conv.participants.includes(newUser.id)) {
        conv.participants.push(newUser.id);
        if (!conv.lastReadTimestamps) conv.lastReadTimestamps = {};
        conv.lastReadTimestamps[newUser.id] = new Date().toISOString();
      }
    });

    // Post an onboarding greeting into the main engineering channel
    const welcomeMsg = {
      id: `msg-${uuidv4().slice(0, 10)}`,
      conversationId: 'conv-2',
      senderId: 'user-admin',
      content: `Welcome @${name} to E-Talk! 🎉 Say hello or try sending a real-time message, emoji reaction, or file attachment.`,
      type: 'text',
      attachments: [],
      replyTo: null,
      reactions: { '👋': ['user-1', 'user-2'] },
      status: 'delivered',
      readBy: ['user-admin'],
      createdAt: new Date().toISOString(),
      isEdited: false,
      isDeleted: false
    };
    this.messages.push(welcomeMsg);
    const mainConv = this.conversations.find((c) => c.id === 'conv-2');
    if (mainConv) {
      mainConv.updatedAt = welcomeMsg.createdAt;
    }

    // Auto-create a welcome direct 1-on-1 chat between Demo Admin and the new user
    const directConvId = `conv-dm-${newUser.id.replace('user-', '')}`;
    const directConv = {
      id: directConvId,
      type: 'direct',
      name: null,
      avatar: null,
      participants: ['user-admin', newUser.id],
      adminId: 'user-admin',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastReadTimestamps: {
        'user-admin': new Date().toISOString(),
        [newUser.id]: new Date(Date.now() - 30 * 1000).toISOString()
      }
    };
    this.conversations.push(directConv);

    const adminDirectMsg = {
      id: `msg-${uuidv4().slice(0, 10)}`,
      conversationId: directConvId,
      senderId: 'user-admin',
      content: `Hi ${name}! 👋 Welcome to E-Talk. I'm the system administrator. Feel free to message me here to test 1-on-1 direct chat, typing indicators, and emoji reactions!`,
      type: 'text',
      attachments: [],
      replyTo: null,
      reactions: { '🚀': ['user-admin'] },
      status: 'delivered',
      readBy: ['user-admin'],
      createdAt: new Date().toISOString(),
      isEdited: false,
      isDeleted: false
    };
    this.messages.push(adminDirectMsg);

    const { password: _, ...safeUser } = newUser;
    return safeUser;
  }

  restoreUser({ id, email, name, avatar, bio }) {
    let user = this.users.find((u) => u.id === id || (email && u.email?.toLowerCase() === email.toLowerCase()));
    if (!user) {
      user = {
        id: id || `user-${uuidv4().slice(0, 8)}`,
        name: name || (email ? email.split('@')[0] : 'Restored User'),
        email: email || `${id}@example.com`,
        password: 'restored-session-password',
        avatar: avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name || id || 'user')}`,
        bio: bio || 'Available',
        status: 'online',
        lastSeen: new Date().toISOString()
      };
      this.users.push(user);

      // Ensure enrolled in default team channels
      const defaultGroupIds = ['conv-2', 'conv-4'];
      defaultGroupIds.forEach((convId) => {
        const conv = this.conversations.find((c) => c.id === convId);
        if (conv && !conv.participants.includes(user.id)) {
          conv.participants.push(user.id);
          if (!conv.lastReadTimestamps) conv.lastReadTimestamps = {};
          conv.lastReadTimestamps[user.id] = new Date().toISOString();
        }
      });

      // Ensure direct 1-on-1 conversation with Demo Admin exists
      const hasDirectWithAdmin = this.conversations.some(
        (c) =>
          c.type === 'direct' &&
          c.participants.includes('user-admin') &&
          c.participants.includes(user.id)
      );
      if (!hasDirectWithAdmin) {
        const directConvId = `conv-dm-${user.id.replace('user-', '')}`;
        this.conversations.push({
          id: directConvId,
          type: 'direct',
          name: null,
          avatar: null,
          participants: ['user-admin', user.id],
          adminId: 'user-admin',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          lastReadTimestamps: {
            'user-admin': new Date().toISOString(),
            [user.id]: new Date(Date.now() - 30 * 1000).toISOString()
          }
        });
        this.messages.push({
          id: `msg-${uuidv4().slice(0, 10)}`,
          conversationId: directConvId,
          senderId: 'user-admin',
          content: `Hi ${user.name}! 👋 Welcome to E-Talk. I'm the system administrator. Feel free to message me here to test 1-on-1 direct chat, typing indicators, and emoji reactions!`,
          type: 'text',
          attachments: [],
          replyTo: null,
          reactions: { '🚀': ['user-admin'] },
          status: 'delivered',
          readBy: ['user-admin'],
          createdAt: new Date().toISOString(),
          isEdited: false,
          isDeleted: false
        });
      }
    }
    const { password: _, ...safeUser } = user;
    return safeUser;
  }

  updateUserStatus(userId, status) {
    const user = this.users.find((u) => u.id === userId);
    if (user) {
      user.status = status;
      user.lastSeen = new Date().toISOString();
    }
    return user;
  }

  // --- Conversations ---
  getConversationsForUser(userId) {
    const userConvs = this.conversations.filter((c) => c.participants.includes(userId));

    return userConvs.map((c) => {
      // Find latest message
      const convMessages = this.messages
        .filter((m) => m.conversationId === c.id && !m.isDeleted)
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      const lastMessage = convMessages[convMessages.length - 1] || null;

      // Calculate unread count
      const lastRead = c.lastReadTimestamps?.[userId] ? new Date(c.lastReadTimestamps[userId]) : new Date(0);
      const unreadCount = convMessages.filter(
        (m) => m.senderId !== userId && new Date(m.createdAt) > lastRead
      ).length;

      // Populate participant details
      const participantDetails = c.participants
        .map((pid) => this.getUser(pid))
        .filter(Boolean);

      let displayName = c.name;
      let displayAvatar = c.avatar;
      let otherUser = null;

      if (c.type === 'direct') {
        const otherId = c.participants.find((p) => p !== userId) || userId;
        otherUser = this.getUser(otherId);
        displayName = otherUser ? otherUser.name : 'Unknown User';
        displayAvatar = otherUser ? otherUser.avatar : null;
      }

      return {
        ...c,
        name: displayName,
        avatar: displayAvatar,
        otherUser,
        participantsDetails: participantDetails,
        lastMessage,
        unreadCount
      };
    }).sort((a, b) => {
      const timeA = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : new Date(a.updatedAt).getTime();
      const timeB = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : new Date(b.updatedAt).getTime();
      return timeB - timeA;
    });
  }

  getConversation(id, userId = null) {
    const c = this.conversations.find((conv) => conv.id === id);
    if (!c) return null;

    const participantDetails = c.participants
      .map((pid) => this.getUser(pid))
      .filter(Boolean);

    let displayName = c.name;
    let displayAvatar = c.avatar;
    let otherUser = null;

    if (c.type === 'direct' && userId) {
      const otherId = c.participants.find((p) => p !== userId) || userId;
      otherUser = this.getUser(otherId);
      displayName = otherUser ? otherUser.name : 'Unknown User';
      displayAvatar = otherUser ? otherUser.avatar : null;
    }

    return {
      ...c,
      name: displayName,
      avatar: displayAvatar,
      otherUser,
      participantsDetails: participantDetails
    };
  }

  createConversation({ type, name, avatar, description, participants, adminId }) {
    // If direct chat between 2 people already exists, return existing
    if (type === 'direct') {
      const existing = this.conversations.find(
        (c) =>
          c.type === 'direct' &&
          c.participants.length === 2 &&
          participants.every((p) => c.participants.includes(p))
      );
      if (existing) {
        return this.getConversation(existing.id, adminId);
      }
    }

    const nowIso = new Date().toISOString();
    const lastReadTimestamps = {};
    participants.forEach((p) => {
      lastReadTimestamps[p] = nowIso;
    });

    const newConv = {
      id: `conv-${uuidv4().slice(0, 8)}`,
      type: type || 'direct',
      name: name || null,
      avatar: avatar || null,
      description: description || '',
      participants,
      adminId: adminId || participants[0],
      createdAt: nowIso,
      updatedAt: nowIso,
      lastReadTimestamps
    };

    this.conversations.push(newConv);
    return this.getConversation(newConv.id, adminId);
  }

  markConversationRead(conversationId, userId) {
    const conv = this.conversations.find((c) => c.id === conversationId);
    if (!conv) return null;

    if (!conv.lastReadTimestamps) {
      conv.lastReadTimestamps = {};
    }
    const readTime = new Date().toISOString();
    conv.lastReadTimestamps[userId] = readTime;

    // Update message readBy and status
    const updatedMessages = [];
    this.messages.forEach((msg) => {
      if (msg.conversationId === conversationId && msg.senderId !== userId) {
        if (!msg.readBy) msg.readBy = [msg.senderId];
        if (!msg.readBy.includes(userId)) {
          msg.readBy.push(userId);
          msg.status = 'read';
          updatedMessages.push(msg);
        }
      }
    });

    return { conversationId, userId, readTime, updatedMessages };
  }

  deleteConversation(conversationId, userId) {
    const convIndex = this.conversations.findIndex((c) => c.id === conversationId);
    if (convIndex === -1) return null;

    const conv = this.conversations[convIndex];
    if (!conv.participants.includes(userId)) {
      throw new Error('Unauthorized to delete this conversation');
    }

    // Remove conversation
    this.conversations.splice(convIndex, 1);
    // Remove messages in this conversation
    this.messages = this.messages.filter((m) => m.conversationId !== conversationId);

    return { id: conversationId };
  }

  // --- Messages ---
  getMessages(conversationId, { limit = 20, before = null }) {
    let convMessages = this.messages.filter((m) => m.conversationId === conversationId);

    // Sort ascending by time
    convMessages.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    if (before) {
      const beforeTime = new Date(before).getTime();
      convMessages = convMessages.filter((m) => new Date(m.createdAt).getTime() < beforeTime);
    }

    const total = convMessages.length;
    const startIndex = Math.max(0, total - limit);
    const paginated = convMessages.slice(startIndex);
    const hasMore = startIndex > 0;

    // Enrich messages with sender information and populated reply message
    const enriched = paginated.map((msg) => this.enrichMessage(msg));

    return {
      messages: enriched,
      hasMore,
      oldestTimestamp: enriched.length > 0 ? enriched[0].createdAt : null
    };
  }

  enrichMessage(msg) {
    const sender = this.getUser(msg.senderId);
    let replyToMsg = null;
    if (msg.replyTo) {
      const original = this.messages.find((m) => m.id === msg.replyTo);
      if (original) {
        const replySender = this.getUser(original.senderId);
        replyToMsg = {
          id: original.id,
          content: original.isDeleted ? 'This message was deleted' : original.content,
          senderName: replySender ? replySender.name : 'User',
          type: original.type
        };
      }
    }

    return {
      ...msg,
      sender: sender || { id: msg.senderId, name: 'Unknown', avatar: null },
      replyToMessage: replyToMsg
    };
  }

  createMessage({
    conversationId,
    senderId,
    content,
    type = 'text',
    attachments = [],
    replyTo = null,
    metadata = null
  }) {
    const conv = this.conversations.find((c) => c.id === conversationId);
    if (!conv) return null;

    const nowIso = new Date().toISOString();
    const newMsg = {
      id: `msg-${uuidv4().slice(0, 10)}`,
      conversationId,
      senderId,
      content,
      type,
      attachments: attachments || [],
      replyTo: replyTo || null,
      reactions: {},
      status: 'delivered', // Delivered to server
      readBy: [senderId],
      createdAt: nowIso,
      isEdited: false,
      isDeleted: false,
      ...(metadata ? { metadata } : {})
    };

    this.messages.push(newMsg);
    conv.updatedAt = nowIso;

    if (!conv.lastReadTimestamps) conv.lastReadTimestamps = {};
    conv.lastReadTimestamps[senderId] = nowIso;

    return this.enrichMessage(newMsg);
  }

  updateMessage(messageId, userId, newContent) {
    const msg = this.messages.find((m) => m.id === messageId);
    if (!msg) return null;
    if (msg.senderId !== userId) {
      throw new Error('Unauthorized to edit this message');
    }
    if (msg.isDeleted) {
      throw new Error('Cannot edit a deleted message');
    }

    msg.content = newContent;
    msg.isEdited = true;
    msg.editedAt = new Date().toISOString();

    return this.enrichMessage(msg);
  }

  deleteMessage(messageId, userId) {
    const msg = this.messages.find((m) => m.id === messageId);
    if (!msg) return null;
    if (msg.senderId !== userId) {
      throw new Error('Unauthorized to delete this message');
    }

    msg.isDeleted = true;
    msg.content = 'This message was deleted';
    msg.attachments = [];
    msg.reactions = {};

    return this.enrichMessage(msg);
  }

  toggleReaction(messageId, userId, emoji) {
    const msg = this.messages.find((m) => m.id === messageId);
    if (!msg) return null;

    if (!msg.reactions) msg.reactions = {};
    if (!msg.reactions[emoji]) msg.reactions[emoji] = [];

    const existingIndex = msg.reactions[emoji].indexOf(userId);
    if (existingIndex > -1) {
      // Remove reaction
      msg.reactions[emoji].splice(existingIndex, 1);
      if (msg.reactions[emoji].length === 0) {
        delete msg.reactions[emoji];
      }
    } else {
      // Add reaction
      msg.reactions[emoji].push(userId);
    }

    return this.enrichMessage(msg);
  }

  searchMessages(query, conversationId = null, userId = null) {
    if (!query || !query.trim()) return [];
    const q = query.toLowerCase().trim();

    let accessibleConvIds = [];
    if (conversationId) {
      accessibleConvIds = [conversationId];
    } else if (userId) {
      accessibleConvIds = this.conversations
        .filter((c) => c.participants.includes(userId))
        .map((c) => c.id);
    } else {
      accessibleConvIds = this.conversations.map((c) => c.id);
    }

    const matches = this.messages.filter(
      (m) =>
        accessibleConvIds.includes(m.conversationId) &&
        !m.isDeleted &&
        m.content &&
        m.content.toLowerCase().includes(q)
    );

    return matches
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 30)
      .map((m) => this.enrichMessage(m));
  }
}

export const db = new Database();
