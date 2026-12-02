import type { ToolResultBlockParam, ToolUseBlock } from '@anthropic-ai/sdk/resources/messages';
import { describe, expect, test } from 'vitest';
import { metorialAnthropic } from './metorialAnthropic';

let fakeTools: Record<string, (args: any) => Promise<any>> = {
  ok: async () => ({ content: [{ type: 'text', text: 'fine' }] }),
  reportsError: async () => ({
    content: [{ type: 'text', text: 'not found' }],
    isError: true
  }),
  throws: async () => {
    throw new Error('MCP error -32000: rate limited');
  }
};

let session = {
  getToolManager: async () =>
    ({
      getTools: () => [],
      getTool: (name: string) => (fakeTools[name] ? { call: fakeTools[name] } : undefined)
    }) as any
};

let call = (name: string, input: unknown = {}): ToolUseBlock =>
  ({ type: 'tool_use', id: `id_${name}`, name, input }) as ToolUseBlock;

let results = async (calls: ToolUseBlock[]) => {
  let adapter = await metorialAnthropic().__resolve(session);
  let message = await adapter.callTools(calls);
  return message.content as ToolResultBlockParam[];
};

describe('metorialAnthropic callTools', () => {
  test('leaves successful results unflagged', async () => {
    let [result] = await results([call('ok')]);
    expect(result.is_error).toBeUndefined();
    expect(result.content).toBe(JSON.stringify({ content: [{ type: 'text', text: 'fine' }] }));
  });

  test('flags a thrown tool error', async () => {
    let [result] = await results([call('throws')]);
    expect(result).toMatchObject({
      is_error: true,
      content: '[ERROR] Tool call failed: MCP error -32000: rate limited'
    });
  });

  test('flags an MCP result with isError', async () => {
    let [result] = await results([call('reportsError')]);
    expect(result.is_error).toBe(true);
  });

  test('flags an unknown tool and invalid JSON input', async () => {
    let [unknown, badJson] = await results([call('missing'), call('ok', '{not json')]);
    expect(unknown).toMatchObject({ is_error: true });
    expect(badJson).toMatchObject({ is_error: true });
  });
});
