export interface WordCounterStats {
  words: number;
  characters: number;
  charactersWithoutSpaces: number;
  sentences: number;
  paragraphs: number;
  readingTimeLabel: string;
  speakingTimeLabel: string;
}

export const READING_WORDS_PER_MINUTE = 200;
export const SPEAKING_WORDS_PER_MINUTE = 130;

function countGraphemes(text: string): number {
  if (!text) return 0;
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, {
      granularity: "grapheme",
    });
    let count = 0;
    for (const _ of segmenter.segment(text)) {
      void _;
      count += 1;
    }
    return count;
  }
  return Array.from(text).length;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;

  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "word" });
    let count = 0;
    for (const part of segmenter.segment(trimmed)) {
      if (part.isWordLike) {
        count += 1;
      }
    }
    return count;
  }

  const matches = trimmed.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu);
  return matches ? matches.length : 0;
}

function countSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;

  // Match sentence-ending punctuation (. ! ? ellipsis CJK sentence marks) or trailing final clause.
  const segments = trimmed
    .split(/(?:[.!?…\u3002\uff01\uff1f]+(?=\s|$)|[\r\n]+)/u)
    .map((part) => part.trim())
    .filter((part) => /[\p{L}\p{N}]/u.test(part));

  return segments.length > 0 ? segments.length : 1;
}

function countParagraphs(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;

  return trimmed
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0).length;
}

function formatDuration(words: number, wordsPerMinute: number): string {
  if (words === 0) return "0 sec";
  const totalSeconds = Math.max(1, Math.round((words / wordsPerMinute) * 60));
  if (totalSeconds < 60) {
    return `${totalSeconds} sec`;
  }
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return seconds === 0 ? `${minutes} min` : `${minutes} min ${seconds} sec`;
}

export function analyzeText(text: string): WordCounterStats {
  const words = countWords(text);
  const characters = countGraphemes(text);
  const textWithoutSpaces = text.replace(/\s+/gu, "");
  const charactersWithoutSpaces = countGraphemes(textWithoutSpaces);
  const sentences = countSentences(text);
  const paragraphs = countParagraphs(text);

  return {
    words,
    characters,
    charactersWithoutSpaces,
    sentences,
    paragraphs,
    readingTimeLabel: formatDuration(words, READING_WORDS_PER_MINUTE),
    speakingTimeLabel: formatDuration(words, SPEAKING_WORDS_PER_MINUTE),
  };
}
