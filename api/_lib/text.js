const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;
// Zero-width and direction-override characters, plus blank-looking fillers (U+3164, U+115F, U+1160, U+FFA0).
const INVISIBLE = /[​-‏‪-‮⁠-⁤⁦-⁩﻿ㅤᅟᅠﾠ]/g;
const MARK_RUN = /\p{M}{3,}/gu;

function base(s) {
  if (typeof s !== 'string') return '';
  return s
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(CONTROL, '')
    .replace(INVISIBLE, '')
    .replace(MARK_RUN, (run) => Array.from(run).slice(0, 2).join(''));
}

export function cleanName(s) {
  return base(s).replace(/\s+/g, ' ').trim();
}

export function cleanBody(s) {
  return base(s).replace(/[ \t]+$/gm, '').trim().replace(/\n{3,}/g, '\n\n');
}

// A name needs at least two letters or digits, so it cannot be all symbols or marks.
export function hasLettersOrDigits(s, min = 2) {
  return (s.match(/[\p{L}\p{N}]/gu) || []).length >= min;
}

export function countLinks(s) {
  return (s.match(/https?:\/\//gi) || []).length;
}

export function length(s) {
  return Array.from(s).length;
}
