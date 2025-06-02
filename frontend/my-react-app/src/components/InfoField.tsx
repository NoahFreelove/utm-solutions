interface InfoFieldProps {
  fieldName: string;
  placeholder: string;
}

export default function InfoField({ fieldName, placeholder }: InfoFieldProps) {
  return (
    <div>
      <h4 className="font-poppins text-[17px]">{fieldName}</h4>
      <input
        className="bg-[#F9F9F9] w-[41vw] mt-[8px] h-[45px] text-[16.7px] shadow-sm rounded-md pl-[20px]"
        placeholder={placeholder}
      />
    </div>
  );
}
