import React, {useState, useEffect, useRef} from 'react';
import {Calendar} from '@/components/ui/calendar';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';

interface InfoFieldProps {
    fieldName: string;
    placeholder: string;
    calendar: boolean;
    dropdown: boolean;
    dropdownOptions?: string[];
    edit: boolean;
    inputValue: string;
    setInputValue: Function;
    interests?: string[];
    setInterests?: Function;
}

export default function InfoField({
                                      fieldName,
                                      placeholder,
                                      calendar,
                                      dropdown,
                                      dropdownOptions,
                                      edit,
                                      inputValue,
                                      setInputValue,
                                      interests,
                                      setInterests

                                  }: InfoFieldProps) {
    const [dropped, setDropped] = useState(false);
    // const [showCalendar, setShowCalendar] = useState(false);
    const [date, setDate] = React.useState<Date | undefined>(new Date());
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [focused, setFocused] = useState(false);
    const [interestSearch, setInterestSearch] = useState('');

    useEffect(() => {
        if (!focused) {
            setInputValue(selectedOption || '');
        }
    }, [focused, selectedOption]);

    const refWrapper = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleOuterClick(event: MouseEvent) {
            if (refWrapper.current && !refWrapper.current.contains(event.target as Node)) {
                setDropped(false);
            }
        }

        if (dropped) {
            document.addEventListener('mousedown', handleOuterClick);
        } else {
            document.removeEventListener('mousedown', handleOuterClick);
        }
        return () => {
            document.removeEventListener('mousedown', handleOuterClick);
            setFocused(false);
        };
    }, [dropped]);

    return (
        <div className="w-full">
            <h4 className="font-poppins text-[17px]">{fieldName}</h4>
            <div className="relative w-full">
                <input
                    disabled={!edit}
                    className={`bg-[#F9F9F9] w-full mt-[8px] h-[45px] text-[16.7px] shadow-sm ${
                        !dropped ? 'rounded-md' : 'rounded-t-md'
                    } pl-[20px]`}
                    placeholder={placeholder}
                    value={calendar ? date?.toLocaleDateString() || '' : (fieldName === 'Interests' ? interestSearch : inputValue)}
                    readOnly={!edit && fieldName !== 'Interests'}
                    onClick={() => {
                        if (dropdown && edit) {
                            setDropped(!dropped);
                            setFocused(true);
                        }
                    }}
                    onBlur={() => {
                        setFocused(false);
                        if (
                            dropdownOptions &&
                            dropdownOptions.some((option) => option.toLowerCase() === inputValue.toLowerCase())
                        ) {
                            setSelectedOption(
                                inputValue.charAt(0).toUpperCase() + inputValue.slice(1).toLowerCase()
                            );
                        } else if (dropdown && fieldName !== 'Interests') {
                            setInputValue(selectedOption || '');
                        }
                    }}
                    onChange={(e) => {
                        if (fieldName === 'Interests') {
                            setInterestSearch(e.target.value);
                            return;
                        }
                        const val = e.target.value;
                        let cleaned = val;
                        if (fieldName === 'Anonymous Alias') {
                            cleaned = val
                                .trim()
                                .slice(0, 20);
                        }
                        setInputValue(cleaned);
                    }}
                />
                {calendar && (
                    <div>
                        <Dialog>
                            <DialogTrigger>
                                <svg
                                    width="24"
                                    height="24"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="relative left-[-45px] top-[19px]"
                                    // onClick={() => setShowCalendar(!showCalendar)}
                                >
                                    <path
                                        fill-rule="evenodd"
                                        clip-rule="evenodd"
                                        d="M7.5 1C8.05228 1 8.5 1.44772 8.5 2V3H15.5V2C15.5 1.44772 15.9477 1 16.5 1C17.0523 1 17.5 1.44772 17.5 2V3.02469C20.0267 3.27555 22 5.40733 22 8V17C22 19.7614 19.7614 22 17 22H7C4.23858 22 2 19.7614 2 17V8C2 5.40733 3.97334 3.27555 6.5 3.02469V2C6.5 1.44772 6.94772 1 7.5 1ZM4.17071 7H19.8293C19.4175 5.83481 18.3062 5 17 5H7C5.69378 5 4.58254 5.83481 4.17071 7ZM20 9H4V17C4 18.6569 5.34315 20 7 20H17C18.6569 20 20 18.6569 20 17V9Z"
                                        fill="#292D32"
                                    />
                                </svg>
                            </DialogTrigger>
                            <DialogContent className="w-[330px]">
                                <DialogHeader>
                                    <DialogTitle>Select Date</DialogTitle>
                                </DialogHeader>
                                <Calendar
                                    mode="single"
                                    selected={date}
                                    onSelect={setDate}
                                    className="rounded-md border bg-white w-full items-center flex justify-center"
                                />
                            </DialogContent>
                        </Dialog>
                    </div>
                )}
                {dropdown && edit && (
                    <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="absolute right-5 -translate-y-8 cursor-pointer"
                        onMouseDown={(e) => {
                            if (edit) {
                                e.stopPropagation();
                                setDropped(!dropped);
                            }
                        }}
                    >
                        <g opacity="0.5">
                            <path
                                d="M19.92 8.95001L13.4 15.47C12.63 16.24 11.37 16.24 10.6 15.47L4.07996 8.95001"
                                stroke="#292D32"
                            />
                        </g>
                    </svg>
                )}
            </div>
            {dropped && (
                <div
                    className="absolute bg-white w-[41vw] z-1000 border max-h-[170px] flex flex-col overflow-y-auto"
                    ref={refWrapper}
                >
                    {dropdownOptions
                        ?.filter((option) => option.toLowerCase().includes(fieldName === 'Interests' ? interestSearch.toLowerCase() : inputValue.toLowerCase()))
                        .map((option, index) => (
                            <div
                                key={index}
                                className="border py-[8px] pl-4 hover:bg-gray-100 w-full"
                                onMouseDown={() => {
                                    setDropped(false);
                                    setFocused(false);
                                    if (fieldName === 'Interests') {
                                        if (!interests?.includes(option) && setInterests && interests !== undefined) {
                                            setInterests([...interests, option]);
                                        }
                                        setInterestSearch('');
                                    } else {
                                        setSelectedOption(option);
                                        setInputValue(option);
                                    }
                                }}
                            >
                                <button type="button">{option}</button>
                            </div>
                        ))}
                </div>
            )}
            {fieldName === 'Interests' && (
                <div className="flex flex-wrap gap-3 mt-5">
                    {interests?.map((interest, index) => (
                        <div
                            key={index}
                            className="bg-gray-100 rounded-xl px-3 py-2 text-sm flex items-center text-center justify-center"
                        >
                            {edit && <div
                                className="pr-2 font-prompt text-gray-500 hover:text-red-500 hover:cursor-pointer text-[18px] mb-1"
                                onClick={() => {
                                    setInterests?.(interests.filter((_, i) => i !== index))
                                }}
                            >
                                x
                            </div>}
                            {interest}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
