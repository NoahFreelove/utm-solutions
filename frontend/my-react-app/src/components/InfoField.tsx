export interface InfoFieldProps {
    val: any;
    maxLength: number;
    changeVal: (val: any) => void;
    editMode: boolean;
    type: string;  // Add type prop
}

export default function InfoField({ val, maxLength, changeVal, editMode, type }: InfoFieldProps) {
    return (
        <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">{type}</label>
            {editMode ? (
                <input
                    type="text"
                    value={val || ''}
                    onChange={(e) => changeVal(e.target.value)}
                    maxLength={maxLength}
                    className="border rounded px-2 py-1"
                />
            ) : (
                <div className="text-gray-900">{val || 'Not set'}</div>
            )}
        </div>
    );
}
