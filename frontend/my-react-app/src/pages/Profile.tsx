import InfoField from '../components/InfoField';
import {Link} from 'react-router-dom';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {useState, useEffect} from 'react';
import {useAuth} from "@/contexts/AuthContext.tsx";
import Layout from "@/components/Layout.tsx";
import {updateUserProfile, uploadProfilePicture, getValidInterests} from "@/lib/api.ts";

export default function Profile() {
    const user2 = useAuth().user;
    const reloadUserData = useAuth().checkLoggedIn;

    const [user, setUser] = useState(JSON.parse(JSON.stringify(user2)));

    const [newEmail, setNewEmail] = useState('');
    const [confirmEmail, setConfirmEmail] = useState('');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);

    const [profileImg, setProfileImg] = useState<File | null>(null);
    const [imgPreview, setImgPreview] = useState<string | null>(null);

    const [changesMap, setChangesMap] = useState<Map<string, any>>(new Map());
    const [saving, setSaving] = useState(false);

    const [validInterests, setValidInterests] = useState<string[]>([]);

    const updateProfileInDB = async () => {
        let allSuccess = true;
        // enforce no empty map fields
        for (const [key, value] of changesMap.entries()) {
            if (typeof value === 'string' && value.trim() === '') {
                changesMap.delete(key);
            }
        }

        if (changesMap.size === 0 && !profileImg) {
            return;
        }
        setSaving(true);

        const payload: { [key: string]: any } = {};
        for (const [key, value] of changesMap.entries()) {
            // if string trim it
            if (typeof value === 'string') {
                payload[key] = value.trim();
            } else {
                payload[key] = value;
            }
        }

        if (Object.keys(payload).length > 0) {
            const res = await updateUserProfile(payload);
            if (!res.success) {
                alert(`Failed to update profile: ${res.message}`);
                allSuccess = false;
            }
        }

        if (profileImg) {
            const formData = new FormData();
            formData.append('profilePicture', profileImg);
            const uploadRes = await uploadProfilePicture(formData);
            if (!uploadRes.success) {
                alert(`Failed to upload profile picture: ${uploadRes.message}`);
                allSuccess = false;
            } else {

            }
            setProfileImg(null);
        }
        if (allSuccess) {
            alert('Profile updated successfully!');
        }
        await reloadUserData();


        setChangesMap(new Map());
        setSaving(false);
    }

    useEffect(() => {
        if (!profileImg) {
            setImgPreview(null);
            return;
        }
        const objectUrl = URL.createObjectURL(profileImg);
        setImgPreview(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [profileImg]);

    useEffect(() => {
        const tmp = async () => {
            while (!user2) {
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
            setUser(JSON.parse(JSON.stringify(user2)));
            setImgPreview(user.avatarUrl??  "/images/defaultpfp.png");
        }
        tmp();
    }, []);

    useEffect(() => {
        const tmp = async () => {
            const res = await getValidInterests();
            let cleaned = []
            for (const interest of res.data) {
                if (interest.name.trim() !== '') {
                    cleaned.push(interest.name);
                }
            }
            setValidInterests(cleaned);
        }
        tmp();
    }, []);
    function checkValidEmail(email: string): boolean {
        const reg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return reg.test(email);
    }

    const handleSubmit = () => {
        if (!newEmail || !confirmEmail) {
            alert('Please file in both fields.');
            return;
        }
        if (newEmail !== confirmEmail) {
            alert('Emails do not match.');
            return;
        }
        if (!checkValidEmail(newEmail)) {
            alert('Please enter a valid email address.');
            return;
        }
        console.log('Email changed to:', newEmail);
        setChangesMap(new Map(changesMap).set('email', newEmail));
        setNewEmail('');
        setConfirmEmail('');
        setDialogOpen(false);
    };

    return (
        <Layout>
            <div className="bg-[#F9F9F9] min-h-screen flex justify-center">
                <div
                    className="bg-white w-[96%] h-[1400px] sm:h-[1350px] md:h-[1000px] lg:h-[850px] my-[40px] rounded-2xl shadow-md">
                    <div className="mx-[70px] mt-[50px] font-inter">
                        {/*<h1 className="text-[26.5px] font-medium text-gray-800">Welcome, {user?.first_name ?? "?"}</h1>*/}
                        <div className="flex flex-col lg:flex-row justify-between">
                            <div className="flex space-x-8 mt-[35px]">
                                <div className="relative w-[107px] h-[107px]">
                                    {imgPreview && (
                                        <img
                                            src={imgPreview}
                                            alt="Profile Picture"
                                            className="h-[100px] w-[100px] rounded-full object-cover border border-black top-1 left-0 absolute"
                                        />
                                    )}
                                    {!imgPreview && (
                                        <div
                                            className="h-[100px] w-[100px] rounded-full object-cover border border-black top-1 left-0 absolute"/>
                                    )}
                                    <input
                                        disabled={!editMode}
                                        id="profile-img-upload"
                                        type="file"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={(event) => {
                                            const files = event.target.files;
                                            if (files && files.length > 0) {
                                                setProfileImg(files[0]);
                                            }
                                        }}
                                    />
                                    {editMode && <div
                                        className="absolute top-1 right-1 inline-block cursor-pointer bg-blue-100 text-blue-700 items-center flex justify-center p-1 rounded-full">
                                        <svg
                                            width="25"
                                            height="25"
                                            viewBox="0 0 25 25"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <g >
                                                <rect width="25" height="25"/>
                                                <path
                                                    d="M11.4584 4.16668H4.16671C3.61417 4.16668 3.08427 4.38617 2.69357 4.77687C2.30287 5.16757 2.08337 5.69748 2.08337 6.25001V20.8333C2.08337 21.3859 2.30287 21.9158 2.69357 22.3065C3.08427 22.6972 3.61417 22.9167 4.16671 22.9167H18.75C19.3026 22.9167 19.8325 22.6972 20.2232 22.3065C20.6139 21.9158 20.8334 21.3859 20.8334 20.8333V13.5417M19.2709 2.60418C19.6853 2.18978 20.2473 1.95697 20.8334 1.95697C21.4194 1.95697 21.9815 2.18978 22.3959 2.60418C22.8103 3.01858 23.0431 3.58063 23.0431 4.16668C23.0431 4.75273 22.8103 5.31478 22.3959 5.72918L12.5 15.625L8.33337 16.6667L9.37504 12.5L19.2709 2.60418Z"
                                                    stroke="black"
                                                />
                                            </g>
                                            <defs>
                                                <clipPath id="clip0_232_2918">
                                                    <rect width="25" height="25" fill="white"/>
                                                </clipPath>
                                            </defs>
                                        </svg>
                                    </div>}
                                    {/* Used chat gpt for this part to figure out how to hide the native "choose file text"
                                        for the file input. After looking through some stack overflow, this seems to be the correct way
                                        to go about doing so (hidding the input and then using htmlFor to style it).*/}
                                    <label
                                        htmlFor="profile-img-upload"
                                        className="absolute rounded-b-full rounded-tl-full w-full h-full inline-block cursor-pointer transition"
                                    />
                                </div>
                                <div className="space-y-[9px] mt-[13px] min-w-[150px]">
                                    <h4 className="text-[21.7px]">{user?.first_name ?? "?"}</h4>
                                    <h5 className="text-[16.5px] font-light">Alias: {user?.anonAlias ?? "?"}</h5>
                                </div>
                            </div>
                            <div className="w-[60%] flex flex-col justify-center items-center">
                                <Link
                                    to="/strengths"
                                    className="border rounded-lg bg-blue-100 font h-[35px] w-[170px] font-poppins text-blue-800 hover:cursor-pointer items-center flex justify-center"
                                >
                                    Modify Strengths
                                </Link>
                                <div
                                    className="flex flex-row flex-wrap space-x-2 mt-[20px] gap-y-2 items-center justify-center">
                                    {/*@ts-ignore*/}
                                    {user?.attributes?.strengths?.map((skill, key) => (
                                        <div
                                            key={key}
                                            className="py-1 px-3 text-[13px] font-poppins bg-gray-100 shadom-sm rounded-md flex-wrap flex items-center jusify-center text-center whitespace-nowrap"
                                        >
                                            {skill}
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <button
                                onClick={async() => {
                                    if(editMode) {
                                        await updateProfileInDB();
                                    }
                                    setEditMode(!editMode)
                                }}
                                disabled={saving}
                                className="bg-blue-800 text-white font-light h-[44px] w-[100px] rounded-lg mt-[20px] lg:mt-[50px] mr-[5px] hover:cursor-pointer "
                            >
                                {saving? "Saving..." : (!editMode ? 'Edit' : 'Save')}
                            </button>
                        </div>
                        <div className="flex flex-col md:flex-row mx-[18.5px] mt-[50px] space-x-9 w-full">
                            <div className="space-y-8 md:w-[47.5%] w-[90%]">
                                <InfoField
                                    fieldName="First Name"
                                    placeholder={"Enter First Name"}
                                    inputValue={user?.first_name ?? ""}
                                    calendar={false}
                                    dropdown={false}
                                    edit={editMode}
                                    setInputValue={(str: string) => {
                                        setChangesMap(new Map(changesMap).set('first_name', str));
                                        setUser({...user, first_name: str});
                                    }}
                                />
                                <InfoField
                                    fieldName="Last Name"
                                    placeholder={"Enter Last Name"}
                                    inputValue={user?.last_name ?? ""}
                                    calendar={false}
                                    dropdown={false}
                                    edit={editMode}
                                    setInputValue={(str: string) => {
                                        setChangesMap(new Map(changesMap).set('last_name', str));
                                        setUser({...user, last_name: str});
                                    }}
                                />
                                {/* <InfoField
                  fieldName="Date of Birth"
                  placeholder="YYYY-MM-DD"
                  calendar={true}
                  dropdown={false}
                /> */}
                                <InfoField
                                    fieldName="Language"
                                    placeholder={"Select Language"}
                                    calendar={false}
                                    dropdown={true}
                                    dropdownOptions={['English', 'French']}
                                    edit={editMode}
                                    inputValue={user?.language ?? ""}
                                    setInputValue={(str: string) => {
                                        setChangesMap(new Map(changesMap).set('language', str));
                                        setUser({...user, language: str});
                                    }}
                                />
                                <div className="mt-[40px]">
                                    <h3 className="text-[19px] font-semibold font-poppins">My Email Address</h3>
                                    <div className="flex space-x-5 mt-[20px]">
                                        <img
                                            src={imgPreview?? ""}
                                            alt="Profile Picture"
                                            className="w-[48px] h-[48px] rounded-full bg-gray-100 border border-gray-200"
                                        />
                                        <div>
                                            <h4 className="text-[18px] mt-[11px] font-poppins">{user?.email}</h4>

                                        </div>
                                    </div>
                                    {editMode &&  <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                                        <DialogTrigger
                                            className="bg-blue-100 text-blue-800 py-2 px-5 rounded-lg mt-[18px]"
                                            onClick={() => setDialogOpen(true)}
                                        >
                                            Change Email Address
                                        </DialogTrigger>
                                        <DialogContent className="w-[330px]">
                                            <DialogHeader>
                                                <DialogTitle>New Email Address</DialogTitle>
                                            </DialogHeader>
                                            <div className="mt-4">
                                                <h3>New Email</h3>
                                                <input
                                                    className="border rounded-md py-1 pl-3 w-full"
                                                    placeholder="Enter New Email Address"
                                                    onChange={(e) => {
                                                        setNewEmail(e.target.value);
                                                    }}
                                                />
                                                <h3 className="mt-2">Confirm Email</h3>
                                                <input
                                                    className="border rounded-md py-1 pl-3 w-full"
                                                    placeholder="Confirm New Email Address"
                                                    onChange={(e) => setConfirmEmail(e.target.value)}
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                className="bg-blue-800 text-white w-[100px] mx-auto py-1 rounded-lg"
                                                onClick={() => handleSubmit()}
                                            >
                                                Submit
                                            </button>
                                        </DialogContent>
                                    </Dialog>}
                                </div>
                            </div>
                            <div className="space-y-8 md:w-[47.5%] w-[90%] max-md:mt-[30px]">
                                <InfoField
                                    fieldName="Anonymous Alias"
                                    placeholder={"Enter Your Anonymous Alias"}
                                    calendar={false}
                                    dropdown={false}
                                    edit={editMode}
                                    inputValue={user?.anonAlias ?? ""}
                                    setInputValue={(str: string) => {
                                        setChangesMap(new Map(changesMap).set('anonAlias', str));
                                        setUser({...user, anonAlias: str});
                                    }}

                                />
                                <InfoField
                                    fieldName="City/Region"
                                    placeholder={"Select City/Region"}
                                    calendar={false}
                                    dropdown={true}
                                    dropdownOptions={[
                                        'Toronto',
                                        'Mississauga',
                                        'Oakville',
                                        'Muskoka Region',
                                        'Halton Region',
                                        'Peel Region',
                                    ]}
                                    inputValue={user?.region ?? ""}
                                    setInputValue={(str: string) => {
                                        setChangesMap(new Map(changesMap).set('region', str));
                                        setUser({...user, region: str});
                                    }}

                                    edit={editMode}
                                />
                                <InfoField
                                    fieldName="Interests"
                                    placeholder={editMode? "Search" : "Press Edit to Add Interests"}
                                    calendar={false}
                                    dropdown={true}
                                    dropdownOptions={validInterests}
                                    inputValue={""}
                                    setInputValue={()=>{}}

                                    interests={user?.interests ?? []}
                                    setInterests={(interests: string[]) => {
                                        setChangesMap(new Map(changesMap).set('interests', interests));
                                        setUser({...user, interests: interests});
                                    }}
                                    edit={editMode}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
