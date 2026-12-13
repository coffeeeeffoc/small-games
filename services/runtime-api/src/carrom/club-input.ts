import { z } from 'zod';
import { chatSendSchema } from '../competition/night-chat-input.js';

const stickerSchema = z.enum(['hello', 'taunt', 'praise']);
export const clubPostSchema = chatSendSchema
  .safeExtend({ sticker: stickerSchema.optional() })
  .refine((input) => !!input.text && (!input.roomCode || input.roomCode.length === 12));
export const roomCodeSchema = z.string().regex(/^[0-9A-F]{12}$/);
export const emoteSchema = z
  .object({
    requestId: z.uuid(),
    round: z.number().int().positive(),
    emote: stickerSchema,
  })
  .strict();
export const friendActionSchema = z
  .object({
    playerId: z.uuid(),
    action: z.enum(['request', 'accept', 'decline', 'withdraw', 'remove']),
  })
  .strict();
