import { z } from 'zod';

// This is an account-private backup, separate from the public postcard.
// Only the authenticated player can address it. Keep the public 1 KiB limit.
const diaryEntry = z
  .object({
    at: z.number().int().min(946684800000).max(253402300799999),
    city: z.number().int().min(0).max(14),
    text: z
      .string()
      .min(1)
      .max(480)
      .refine((text) => {
        const characters = Array.from(text);
        if (!text.trim() || characters.length > 240) return false;
        // Keep line breaks and complete emoji. Reject the same C0 controls,
        // DEL and unpaired UTF-16 surrogates as the local notebook.
        return characters.every((character) => {
          const code = character.codePointAt(0) ?? 0;
          return (
            character === '\n' || (code >= 32 && code !== 127 && (code < 0xd800 || code > 0xdfff))
          );
        });
      }),
  })
  .strict();
export const diaryList = z.array(diaryEntry).max(48);
export const diaryAction = z.discriminatedUnion('action', [
  z.object({ action: z.literal('read-diary') }).strict(),
  z
    .object({
      action: z.literal('write-diary'),
      revision: z
        .number()
        .int()
        .min(0)
        .max(Number.MAX_SAFE_INTEGER - 1),
      entries: diaryList,
    })
    .strict(),
]);
