import { afterEach, describe, expect, it, vi } from 'vitest';
import { RefreshSession } from '../models/refresh-session.model.js';
import { RefreshTokenFamily } from '../models/refresh-token-family.model.js';
import { rotateTokenPair } from './token.service.js';

describe('refresh token family rotation', () => {
  afterEach(() => vi.restoreAllMocks());

  it('fails closed when the presented token is no longer the family current token', async () => {
    const familyUpdate = vi.spyOn(RefreshTokenFamily, 'findOneAndUpdate').mockResolvedValue(null as never);
    const createSession = vi.spyOn(RefreshSession, 'create');

    const result = await rotateTokenPair(
      '507f1f77bcf86cd799439011',
      'family-id',
      'previous-token-hash',
    );

    expect(result).toBeNull();
    expect(familyUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ familyId: 'family-id', currentTokenHash: 'previous-token-hash', revokedAt: null }),
      expect.objectContaining({ $set: expect.objectContaining({ currentTokenHash: expect.any(String) }) }),
      expect.objectContaining({ new: true }),
    );
    expect(createSession).not.toHaveBeenCalled();
  });
});
