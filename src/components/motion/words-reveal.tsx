import type { CSSProperties } from "react";

interface WordsRevealProps {
  text: string;
}

type WordStyle = CSSProperties & { "--word-index": number };

const wordIndex = (index: number): WordStyle => ({ "--word-index": index });

export const WordsReveal = ({ text }: WordsRevealProps) => {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="words-reveal block">
        {words.map((word, index) => (
          <span key={`${word}-${index}`}>
            <span className="inline-block overflow-hidden pb-[0.12em] align-bottom">
              <span className="word inline-block origin-bottom-left" style={wordIndex(index)}>
                {word}
              </span>
            </span>
            {index < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </>
  );
};
