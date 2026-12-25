import assert from 'node:assert/strict';

import { at } from '../../src/engine';
import type { MatchView, Move, Side } from '../../src/engine';
import type { Input } from '../../src/server/http';

/** What one seat of an online room gets back. */
export interface RoomReply {
  code: string;
  key: string;
  seat: Side;
  s: MatchView;
  rev: number;
}

export interface BoardRow {
  watchid: string | null;
  mode: number;
  scenario: number;
  points: number;
  confirmed: number;
  mine: string | null;
}

export interface Board {
  rows: BoardRow[];
  mine: string[];
}

export interface SavedGame {
  verified?: boolean;
  s: MatchView;
}

/** Another website, which must never be able to use a player's saved games. */
export const FOREIGN_ORIGIN = 'https://other.example';

type Send = (request: Request) => Promise<Response>;

/** One of the JSON addresses under /api/. Every request names what it wants in the field `a`. */
export interface Endpoint {
  post(body: Input): Promise<Response>;
  /** Fails the test unless the server accepts the request. */
  ask<Reply>(body: Input): Promise<Reply>;
  /** Fails the test unless the server refuses with exactly this status. */
  refuses(status: number, body: Input): Promise<void>;
}

/**
 * Speaks to Parley's API, in this process or over HTTP.
 * `from` is the page the request claims to come from. Leave it out to send no Origin header.
 */
export function createEndpoint(send: Send, url: string, from?: string): Endpoint {
  const post = (body: Input): Promise<Response> =>
    send(
      new Request(url, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(from === undefined ? {} : { origin: from }),
        },
        body: JSON.stringify(body),
      }),
    );
  const expectStatus = async (status: number, body: Input): Promise<Response> => {
    const response = await post(body);
    const request = `${url} "${String(body['a'])}"`;
    assert.equal(
      response.status,
      status,
      `${request} answered ${response.status}, expected ${status}`,
    );
    return response;
  };

  return {
    post,
    ask: async <Reply>(body: Input) => (await (await expectStatus(200, body)).json()) as Reply,
    refuses: async (status, body) => {
      await expectStatus(status, body);
    },
  };
}

export interface Api {
  room: Endpoint;
  library: Endpoint;
  results: Endpoint;
}

export const createApi = (send: Send, base: string, from?: string): Api => ({
  room: createEndpoint(send, base + '/api/room', from),
  library: createEndpoint(send, base + '/api/library', from),
  results: createEndpoint(send, base + '/api/results', from),
});

/** A move by the player who holds this key, made when the room was at revision `rev`. */
export const moveRequest = (
  player: Pick<RoomReply, 'code' | 'key'>,
  rev: number,
  action: Partial<Move> | null,
): Input => ({ a: 'move', code: player.code, key: player.key, rev, action });

/** The first card in one of the stacks that this player holds. */
export function firstCard({ s: match, seat }: Pick<RoomReply, 's' | 'seat'>, suit: number): number {
  const secret = match.secret[seat];
  assert(secret, 'players see their own hand');
  return at(at(secret.hand, suit), 0);
}
