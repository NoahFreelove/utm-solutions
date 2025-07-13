//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * NewSkillField.tsx
 * Input field component for skills with character count display and validation.
 */

interface CharCountProps {
  type: string;
  val: string;
  length: number;
  changeVal: (val: string) => void;
  warn: boolean;
}

/**
 * NewSkillField Component
 * Renders skill input field with character counter and validation warnings.
 */
export default function NewSkillField({ type, val, length, changeVal, warn }: CharCountProps) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between">
        <h3 className="font-medium">Skill {type}</h3>
        <p
          className={`font-inter text-[13px] pt-1 font-light ${
            val.length === length ? 'text-red-600' : 'text-gray-400'
          }`}
        >{`${val.length}/${length}`}</p>
      </div>
      <input
        className="border py-1 rounded-md pl-2 w-full"
        placeholder="Enter Skill"
        maxLength={length}
        value={val}
        onChange={(e) => changeVal(e.target.value)}
      />
      {warn && (
        <p className="text-red-500 text-[13px]">{`${
          type === 'Name' ? 'Fill in name' : 'Fill in description'
        }`}</p>
      )}
    </div>
  );
}
