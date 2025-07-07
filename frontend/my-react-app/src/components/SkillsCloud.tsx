import ReactWordcloud from 'react-wordcloud';
import type { Word, Callbacks, Options } from 'react-wordcloud';

export default function SkillsCloud() {
  const words = [
    {
      text: 'told',
      value: 150,
    },
    {
      text: 'mistake',
      value: 110,
    },
    {
      text: 'thought',
      value: 162,
    },
    {
      text: 'bad',
      value: 120,
    },
  ];

  const callbacks: Callbacks = {
    getWordColor: () => '#' + Math.floor(Math.random() * 16777215).toString(16),
    getWordTooltip: (word: Word) =>
      `${word.text} (${word.value}) [${word.value > 50 ? 'good' : 'bad'}]`,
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
