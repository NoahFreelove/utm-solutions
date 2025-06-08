interface SkillProps {
  name: string;
  description: string;
}

export default function SkillBlock({ name, description }: SkillProps) {
  return (
    <div className="border rounded-xl p-2">
      <h1 className="font-semibold font-inter">{name}</h1>
      <p className="font-poppins">{description}</p>
    </div>
  );
}
