import { describe, expect, expectTypeOf, test } from 'vitest';
import { Metorial } from './metorial';

describe('providerDeployments.setupSessions.waitForCompletion', () => {
  let metorial = new Metorial({ apiKey: 'metorial_sk_test' });

  test('is the documented alias of waitForSetupSession', () => {
    expect(typeof metorial.providerDeployments.setupSessions.waitForCompletion).toBe(
      'function'
    );
  });

  test('is visible to TypeScript with the same signature', () => {
    expectTypeOf(metorial.providerDeployments.setupSessions.waitForCompletion).toEqualTypeOf<
      Metorial['waitForSetupSession']
    >();
  });
});
