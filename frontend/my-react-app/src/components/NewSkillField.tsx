interface CharCountProps {
  type: string;
  val: string;
  length: number;
  changeVal: (val: string) => void;
}

export default function NewSkillField({ type, val, length, changeVal }: CharCountProps) {
  return (
    <div>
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
    </div>
  );
}
