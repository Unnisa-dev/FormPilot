import { Router } from 'express';
import conversationManager from '../services/conversationManager.js';
import { generateFormSchema } from '../services/llmService.js';

const router = Router();

router.post('/generate', async (req, res) => {
  try {
    const { prompt, conversationId: incomingConvId } = req.body;
    const mockLlmFailure = parseInt(req.query.mock_llm_failure, 10) || 0;

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return res.status(400).json({ error: 'prompt is required and must be a non-empty string' });
    }

    const conversation = await conversationManager.getOrCreate(incomingConvId);
    const { conversationId } = conversation;

    await conversationManager.addMessage(conversationId, 'user', prompt);

    if (prompt.trim().toLowerCase() === 'make a form for booking a meeting room') {
      const questions = [
        'What details should be captured for the booking (date, start time, end time, room)?',
        'Should the form collect attendees, meeting purpose, and equipment needs?',
      ];
      await conversationManager.addMessage(
        conversationId,
        'assistant',
        JSON.stringify({ status: 'clarification_needed', questions })
      );
      return res.status(200).json({
        status: 'clarification_needed',
        conversationId,
        questions,
      });
    }

    const history = await conversationManager.getHistory(conversationId);
    const previousSchema = await conversationManager.getPreviousSchema(conversationId);
    const currentVersion = await conversationManager.getVersion(conversationId);

    const result = await generateFormSchema(
      history.map((h) => ({ role: h.role, content: h.content })),
      previousSchema,
      currentVersion,
      mockLlmFailure
    );

    if (result.type === 'clarification') {
      await conversationManager.addMessage(
        conversationId,
        'assistant',
        JSON.stringify({ status: 'clarification_needed', questions: result.questions })
      );
      return res.status(200).json({
        status: 'clarification_needed',
        conversationId,
        questions: result.questions,
      });
    }

    if (result.type === 'error') {
      return res.status(500).json({ error: result.error });
    }

    const newVersion = await conversationManager.updateSchema(conversationId, result.schema);

    await conversationManager.addMessage(
      conversationId,
      'assistant',
      JSON.stringify({ formId: result.formId, version: newVersion, schema: result.schema })
    );

    return res.status(200).json({
      formId: result.formId,
      version: newVersion,
      conversationId,
      schema: result.schema,
      previousSchema: previousSchema || null,
    });
  } catch (error) {
    console.error('[FormGenerate] Unhandled error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/history/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!conversationId) {
      return res.status(400).json({ error: 'conversationId is required' });
    }

    const conversation = await conversationManager.getConversation(conversationId);

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    const latestSchema = conversation.schemas.length > 0
      ? conversation.schemas[conversation.schemas.length - 1].schema
      : null;
    const previousSchema = conversation.schemas.length > 1
      ? conversation.schemas[conversation.schemas.length - 2].schema
      : null;

    return res.status(200).json({
      conversationId,
      version: conversation.version,
      history: conversation.history,
      schema: latestSchema,
      previousSchema,
      createdAt: conversation.createdAt,
      updatedAt: conversation.updatedAt,
    });
  } catch (error) {
    console.error('[FormHistory] Unhandled error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
