import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { v4 as uuidv4 } from 'uuid';
import config from '../config.js';

class ConversationManager {
  constructor() {
    this.maxConversationHistory = Math.max(1, config.maxConversationHistory);
    this.maxSchemaVersions = Math.max(1, config.maxSchemaVersions);

    const filePath = path.resolve(process.cwd(), config.dbPath);
    const adapter = new JSONFile(filePath);
    this.db = new Low(adapter, { conversations: {} });
    this.ready = this.initialize(filePath);
  }

  async initialize(filePath) {
    await mkdir(path.dirname(filePath), { recursive: true });
    await this.db.read();
    this.db.data ||= { conversations: {} };
    this.db.data.conversations ||= {};
    await this.db.write();
  }

  async ensureReady() {
    await this.ready;
    this.db.data ||= { conversations: {} };
    this.db.data.conversations ||= {};
  }

  clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  buildEmptyConversation() {
    const now = new Date().toISOString();
    return {
      history: [],
      schemas: [],
      version: 0,
      createdAt: now,
      updatedAt: now,
    };
  }

  trimConversation(conversation) {
    if (conversation.history.length > this.maxConversationHistory) {
      conversation.history = conversation.history.slice(-this.maxConversationHistory);
    }

    if (conversation.schemas.length > this.maxSchemaVersions) {
      conversation.schemas = conversation.schemas.slice(-this.maxSchemaVersions);
    }
  }

  async getOrCreate(conversationId) {
    await this.ensureReady();

    if (conversationId && this.db.data.conversations[conversationId]) {
      const conversation = this.db.data.conversations[conversationId];
      this.trimConversation(conversation);
      return { conversationId, ...this.clone(conversation) };
    }

    const newId = conversationId || uuidv4();
    this.db.data.conversations[newId] = this.buildEmptyConversation();
    await this.db.write();

    return {
      conversationId: newId,
      ...this.clone(this.db.data.conversations[newId]),
    };
  }

  async addMessage(conversationId, role, content) {
    await this.ensureReady();

    const conversation = this.db.data.conversations[conversationId];
    if (!conversation) {
      return;
    }

    conversation.history.push({
      role,
      content,
      timestamp: new Date().toISOString(),
    });
    this.trimConversation(conversation);
    conversation.updatedAt = new Date().toISOString();
    await this.db.write();
  }

  async updateSchema(conversationId, schema) {
    await this.ensureReady();

    const conversation = this.db.data.conversations[conversationId];
    if (!conversation) {
      return 1;
    }

    conversation.version += 1;
    conversation.schemas.push({
      version: conversation.version,
      schema: this.clone(schema),
      timestamp: new Date().toISOString(),
    });
    this.trimConversation(conversation);
    conversation.updatedAt = new Date().toISOString();
    await this.db.write();

    return conversation.version;
  }

  async getHistory(conversationId) {
    await this.ensureReady();

    const conversation = this.db.data.conversations[conversationId];
    return conversation ? this.clone(conversation.history) : [];
  }

  async getPreviousSchema(conversationId) {
    await this.ensureReady();

    const conversation = this.db.data.conversations[conversationId];
    if (conversation && conversation.schemas.length > 0) {
      return this.clone(conversation.schemas[conversation.schemas.length - 1].schema);
    }

    return null;
  }

  async getVersion(conversationId) {
    await this.ensureReady();

    const conversation = this.db.data.conversations[conversationId];
    return conversation ? conversation.version : 0;
  }

  async getConversation(conversationId) {
    await this.ensureReady();

    const conversation = this.db.data.conversations[conversationId];
    if (!conversation) {
      return null;
    }

    return this.clone(conversation);
  }
}

export default new ConversationManager();
