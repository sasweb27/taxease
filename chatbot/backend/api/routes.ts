import { FastifyInstance } from 'fastify';
import { AIOrchestrator } from './orchestrator';
import { z } from 'zod';

export const aiRoutes = async (app: FastifyInstance) => {
    const orchestrator = new AIOrchestrator();

    app.post('/chat', async (request, reply) => {
        const { query, message, context, sessionId, stream } = request.body as any;
        const finalQuery = query || message;
        const userId = sessionId || request.ip || "anonymous";

        const response = await orchestrator.handleQuery(userId, finalQuery, {
            ...context,
            sessionId: userId,
        });

        // Handle Streaming Response
        if (stream) {
            reply.raw.setHeader('Content-Type', 'text/event-stream');
            reply.raw.setHeader('Cache-Control', 'no-cache');
            reply.raw.setHeader('Connection', 'keep-alive');

            // Send initial metadata
            reply.raw.write(`data: ${JSON.stringify({ type: 'start', intent: response.intent, sessionId: userId })}\n\n`);

            // Stream words with simulated delay
            const words = response.text.split(' ');
            for (let i = 0; i < words.length; i++) {
                const chunk = words[i] + (i === words.length - 1 ? '' : ' ');
                reply.raw.write(`data: ${JSON.stringify({ type: 'content', chunk })}\n\n`);
                // Simulate thinking speed (avg 50ms per word)
                await new Promise(resolve => setTimeout(resolve, 30 + Math.random() * 40));
            }

            // Send final data
            reply.raw.write(`data: ${JSON.stringify({
                type: 'done',
                sources: response.sources,
                data: response.data,
                next_action: response.next_action
            })}\n\n`);

            reply.raw.end();
            return;
        }

        return response;
    });
};
