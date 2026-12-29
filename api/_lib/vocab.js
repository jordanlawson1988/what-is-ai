export const KINDS = ['note', 'suggestion'];
export const REACTIONS = ['👍', '❤️', '💡', '🎯', '🤔', '😂', '🙏', '🎉'];
export const LIMITS = { nameMin: 2, nameMax: 32, body: 1500, reply: 1000, links: 2, requestBytes: 8192 };
export const REPORTS_TO_HIDE = 3;
export const SECTION_IDS = ['grown', 'what-is-ai', 'what-is-llm', 'lifecycle', 'history', 'compute', 'map', 'path',
  'neuron', 'descent', 'backprop', 'conv', 'diffusion', 'tokens', 'attention', 'heads', 'transformer', 'training',
  'reinforcement', 'reasoning', 'retrieval', 'harness', 'evals', 'interp', 'safety', 'people', 'terms'];
export const RATE = {
  post:    [{ per: 'visitor', max: 5, seconds: 600 }, { per: 'visitor', max: 30, seconds: 86400 }, { per: 'ip', max: 30, seconds: 600 }, { per: 'ip', max: 150, seconds: 86400 }],
  act:     [{ per: 'visitor', max: 60, seconds: 600 }, { per: 'ip', max: 240, seconds: 600 }],
  voteNote:[{ per: 'ip', max: 5, seconds: 86400 }],   // keyed by ip + note id: at most 5 votes a day on one note from one address
  report:  [{ per: 'visitor', max: 10, seconds: 86400 }, { per: 'ip', max: 20, seconds: 86400 }],
  stream:  [{ per: 'ip', max: 30, seconds: 600 }],     // GET /api/realtime
  modFail: [{ per: 'ip', max: 10, seconds: 3600 }],    // wrong moderator tokens
};
export const LIST_MAX = { notes: 200, repliesPerNote: 50 };
export const RESERVED_NAMES = ['jordan lawson', 'moderator', 'admin', 'administrator', 'author', 'staff'];
