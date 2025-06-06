interface SkillProps {
  name: string;
  description: string;
}

export default function SkillBlock({ name, description }: SkillProps) {
  return (
    <div>
      <h1>{name}</h1>
      <p>{description}</p>
    </div>
  );
}
