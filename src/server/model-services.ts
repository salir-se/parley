// The two services that can choose a move, and the check every answer must pass.
import { isOneOf, isRecord } from './http';

const TIMEOUT_MS = 25_000;
const MOVE_RULES =
  'Play Parley. Aim for joint gain in few turns with a fair split. Choose from available ids. Sign with 70 whenever legal. Otherwise establish proof (20s) and terms (30s), then request signature (40s). First digit encodes category, 0 to 5 are category zero. 50s are single-use risk relief. rx 0 challenges, 1 acknowledges, 2 reduces own risk by 12. Defend in crisis. Terms are 0 prepay or 1 phased. Seller floor or buyer ceiling and quote are percentages of list. Choose terms within your mandate. info is [buyer, turn number, turns left, price limit, risk, risk limit, trust, trust floor, preferred term, current quote, current term, evidence played, offer played, last card, known opponent price or -1, known opponent term or -1, known opponent risk limit or -1, known opponent bonus round or -1].';

// Only free models are ever requested. The last entry lets OpenRouter pick any free model
// when the named ones are busy.
const FREE_MODELS = ['z-ai/glm-5.3:free', 'nvidia/nemotron-3.5-super-vl:free', 'openrouter/free'];

/** The values a model may choose for each part of its move. */
type Choices = Record<'id' | 'rx' | 'rate' | 'term', number[]>;

export interface Question {
  /** The player's own key for the service. */
  token: string;
  choices: Choices;
  /** The position, as JSON. */
  input: string;
}

// The parts of an answer that Parley reads. A service may send anything: whatever does not
// lead to a legal move fails here or in checkMove, and the player gets an error status.
interface OpenRouterAnswer {
  choices?: { message?: { content?: string } }[];
}
interface OpenAiAnswer {
  output: { content?: { type: string; text: string }[] }[];
}

/** The model service answered with an error, or with something that is not a move. */
export class ModelError extends Error {
  constructor(readonly status: number) {
    super('The model gave no usable move');
  }
}

const moveSchema = (choices: Choices): object => ({
  type: 'object',
  properties: Object.fromEntries(
    Object.entries(choices).map(([name, values]) => [name, { type: 'integer', enum: values }]),
  ),
  required: Object.keys(choices),
  additionalProperties: false,
});

function checkMove(move: unknown, choices: Choices): Record<string, unknown> {
  const isLegal =
    isRecord(move) &&
    Object.entries(choices).every(([name, values]) => isOneOf(move[name], values));
  if (!isLegal) {
    throw new ModelError(502);
  }
  const { id, rx, rate, term } = move;
  return { id, rx, rate, term };
}

async function askService(
  url: string,
  token: string,
  body: object,
  statusesToPassOn: number[],
  headers: Record<string, string> = {},
): Promise<unknown> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', ...headers },
    // A redirect could send the player's key to another address.
    redirect: 'manual',
    signal: AbortSignal.timeout(TIMEOUT_MS),
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new ModelError(statusesToPassOn.includes(response.status) ? response.status : 502);
  }
  return response.json();
}

async function askOpenRouter({ token, choices, input }: Question): Promise<unknown> {
  const instructions = `${MOVE_RULES} Reply with one JSON object only, with the integer fields id, rx, rate and term. Allowed values: ${JSON.stringify(choices)}`;
  const answer = (await askService(
    'https://openrouter.ai/api/v1/chat/completions',
    token,
    {
      models: FREE_MODELS,
      max_tokens: 1500,
      reasoning: { effort: 'low', exclude: true },
      messages: [
        { role: 'system', content: instructions },
        { role: 'user', content: input },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: { name: 'negotiation_move', strict: true, schema: moveSchema(choices) },
      },
    },
    [401, 402, 403, 429],
    { 'X-Title': 'Parley' },
  )) as OpenRouterAnswer;

  // Free models differ in how strictly they follow the schema, so find the object in the text.
  const text = answer.choices?.[0]?.message?.content ?? '';
  return JSON.parse(/\{[^{}]*\}/.exec(text)?.[0] ?? 'null');
}

async function askOpenAi({ token, choices, input }: Question): Promise<unknown> {
  const answer = (await askService(
    'https://api.openai.com/v1/responses',
    token,
    {
      model: 'gpt-5.4-mini',
      store: false,
      reasoning: { effort: 'none' },
      max_output_tokens: 200,
      instructions: MOVE_RULES,
      input,
      text: {
        format: {
          type: 'json_schema',
          name: 'negotiation_move',
          strict: true,
          schema: moveSchema(choices),
        },
      },
    },
    [401, 403, 429],
  )) as OpenAiAnswer;

  const parts = answer.output.flatMap(({ content }) => content ?? []);
  return JSON.parse(parts.find(({ type }) => type === 'output_text')?.text ?? 'null');
}

/** Asks the service that the key belongs to, and returns a move with allowed values only. */
export async function askModel(question: Question): Promise<Record<string, unknown>> {
  const isOpenRouterKey = question.token.startsWith('sk-or-');
  const move = isOpenRouterKey ? await askOpenRouter(question) : await askOpenAi(question);
  return checkMove(move, question.choices);
}
