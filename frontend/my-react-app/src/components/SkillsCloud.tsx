//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * SkillsCloud.tsx
 * Word cloud component that displays skills with frequency-based sizing.
 */

import ReactWordcloud from 'react-wordcloud';
import type { Word, Callbacks, Options } from 'react-wordcloud';

interface SkillCloudProps {
  skills: string[];
}

/**
 * SkillsCloud Component
 * Renders a word cloud of skills with random colors and frequency-based sizing.
 */
export default function SkillsCloud({ skills }: SkillCloudProps) {
  const wordCounts: Record<string, number> = {};

  /**
   * Counts skill occurrences and converts to word cloud format.
   */
  for (const skill of skills) {
    if (skill in wordCounts) {
      wordCounts[skill]++;
    } else {
      wordCounts[skill] = 1;
    }
  }
  const words = Object.entries(wordCounts).map(([key, val]) => ({
    text: key,
    value: val,
  }));
  console.log(words);

  // const words = [
  //   {
  //     text: 'Tech Savvy',
  //     value: 2,
  //   },
  //   {
  //     text: 'Marketing',
  //     value: 2,
  //   },
  //   {
  //     text: 'Administrative Management',
  //     value: 4,
  //   },
  //   {
  //     text: 'Leadership',
  //     value: 3,
  //   },
  //   {
  //     text: 'Verbal Communication',
  //     value: 1,
  //   },
  //   {
  //     text: 'Innovative Ideas',
  //     value: 5,
  //   },
  //   {
  //     text: 'Public Speaking',
  //     value: 1,
  //   },
  // ];

  const callbacks: Callbacks = {
    getWordColor: () => '#' + Math.floor(Math.random() * 16777215).toString(16),
    getWordTooltip: (word: Word) => `${word.text} (${word.value})`,
  };

  const options: Partial<Options> = {
    fontSizes: [25, 70],
    rotations: 15,
    rotationAngles: [-30, 30],
  };

  const size: [number, number] = [600, 400];

  return (
    <div>
      <ReactWordcloud callbacks={callbacks} options={options} size={size} words={words} />
    </div>
  );
}
