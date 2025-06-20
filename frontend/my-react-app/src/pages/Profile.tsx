import TopBar from '../components/TopBar';
import InfoField from '../components/InfoField';
import { Link } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useState, useEffect } from 'react';

export default function Profile() {
  const date = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const [email, setEmail] = useState('fake_name@ontario.gov');
  const [newEmail, setNewEmail] = useState('');
  const [confirmEmail, setConfirmEmail] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [userSkills, setUserSkills] = useState<string[]>([
    'Data Analysis',
    'Creative Design',
    'Project Management',
    'Resourcefulness',
    'Hands on',
    'Critical Thinking',
  ]);
  const [profileImg, setProfileImg] = useState<File | null>(null);
  const [imgPreview, setImgPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!profileImg) {
      setImgPreview(null);
      return;
    }
    const objectUrl = URL.createObjectURL(profileImg);
    setImgPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [profileImg]);

  function checkValidEmail(email: string): boolean {
    const reg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return reg.test(email);
  }

  const handleSubmit = () => {
    if (!newEmail || !confirmEmail) {
      alert('Please fille in both fields.');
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
    setEmail(newEmail);
    setNewEmail('');
    setConfirmEmail('');
    setDialogOpen(false);
  };

  return (
    <div className="w-full">
      <TopBar />
      <div className="bg-[#F9F9F9] min-h-screen flex justify-center">
        <div className="bg-white w-[96%] h-[1400px] sm:h-[1350px] md:h-[1000px] lg:h-[850px] my-[40px] rounded-2xl shadow-md">
          <div className="mx-[70px] mt-[50px] font-inter">
            <h1 className="text-[26.5px] font-medium text-gray-800">Welcome, First Name</h1>
            <h3 className="text-[17px] text-gray-500 font-light">{date}</h3>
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
                    <div className="h-[100px] w-[100px] rounded-full object-cover border border-black top-1 left-0 absolute" />
                  )}
                  <input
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
                  <div className="absolute top-1 right-1 inline-block cursor-pointer bg-blue-100 text-blue-700 items-center flex justify-center p-1 rounded-full">
                    <svg
                      width="25"
                      height="25"
                      viewBox="0 0 25 25"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <g clip-path="url(#clip0_232_2918)">
                        <rect width="25" height="25" />
                        <path
                          d="M11.4584 4.16668H4.16671C3.61417 4.16668 3.08427 4.38617 2.69357 4.77687C2.30287 5.16757 2.08337 5.69748 2.08337 6.25001V20.8333C2.08337 21.3859 2.30287 21.9158 2.69357 22.3065C3.08427 22.6972 3.61417 22.9167 4.16671 22.9167H18.75C19.3026 22.9167 19.8325 22.6972 20.2232 22.3065C20.6139 21.9158 20.8334 21.3859 20.8334 20.8333V13.5417M19.2709 2.60418C19.6853 2.18978 20.2473 1.95697 20.8334 1.95697C21.4194 1.95697 21.9815 2.18978 22.3959 2.60418C22.8103 3.01858 23.0431 3.58063 23.0431 4.16668C23.0431 4.75273 22.8103 5.31478 22.3959 5.72918L12.5 15.625L8.33337 16.6667L9.37504 12.5L19.2709 2.60418Z"
                          stroke="black"
                          stroke-width="3"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        />
                      </g>
                      <defs>
                        <clipPath id="clip0_232_2918">
                          <rect width="25" height="25" fill="white" />
                        </clipPath>
                      </defs>
                    </svg>
                  </div>
                  {/* Used chat gpt for this part to figure out how to hide the native "choose file text" 
                  for the file input. After looking through some stack overflow, this seems to be the correct way 
                  to go about doing so (hidding the input and then using htmlFor to style it).*/}
                  <label
                    htmlFor="profile-img-upload"
                    className="absolute rounded-b-full rounded-tl-full w-full h-full inline-block cursor-pointer transition"
                  />
                </div>
                <div className="space-y-[9px] mt-[13px]">
                  <h4 className="text-[21.7px]">Username</h4>
                  <h5 className="text-[16.5px] font-light">Full Name</h5>
                </div>
              </div>
              <div className="w-[60%] flex flex-col justify-center items-center">
                <Link
                  to="/strengths"
                  className="border rounded-lg bg-blue-100 font h-[35px] w-[170px] font-poppins text-blue-600 hover:cursor-pointer items-center flex justify-center"
                >
                  Modify Strengths
                </Link>
                <div className="flex flex-row flex-wrap space-x-2 mt-[20px] gap-y-2 items-center justify-center">
                  {userSkills.map((skill, key) => (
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
                onClick={() => setEditMode(!editMode)}
                className="bg-blue-500 text-white font-light h-[44px] w-[100px] rounded-lg mt-[20px] lg:mt-[50px] mr-[5px]"
              >
                {!editMode ? 'Edit' : 'Save'}
              </button>
            </div>
            <div className="flex flex-col md:flex-row mx-[18.5px] mt-[50px] space-x-9 w-full">
              <div className="space-y-8 md:w-[47.5%] w-[90%]">
                <InfoField
                  fieldName="First Name"
                  placeholder="Enter First Name"
                  calendar={false}
                  dropdown={false}
                  edit={editMode}
                />
                <InfoField
                  fieldName="Last Name"
                  placeholder="Enter Last Name"
                  calendar={false}
                  dropdown={false}
                  edit={editMode}
                />
                {/* <InfoField
                  fieldName="Date of Birth"
                  placeholder="YYYY-MM-DD"
                  calendar={true}
                  dropdown={false}
                /> */}
                <InfoField
                  fieldName="Language"
                  placeholder="Enter Language"
                  calendar={false}
                  dropdown={true}
                  dropdownOptions={['English', 'French']}
                  edit={editMode}
                />
                <div className="mt-[40px]">
                  <h3 className="text-[19px] font-semibold font-poppins">My Email Address</h3>
                  <div className="flex space-x-5 mt-[20px]">
                    <div className="w-[48px] h-[48px] rounded-full bg-gray-100 border border-gray-200"></div>
                    <div>
                      <h4 className="text-[18px] mt-[11px] font-poppins">{email}</h4>
                      {/* <h5 className="underline font-light text-gray-400 font-poppins text-[17.5px]">
                        1 month ago
                      </h5> */}
                    </div>
                  </div>
                  {/* <button className="bg-blue-100 text-blue-600 py-2 px-5 rounded-lg mt-[18px]">
                    Change Email Address
                  </button> */}
                  <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger
                      className="bg-blue-100 text-blue-600 py-2 px-5 rounded-lg mt-[18px]"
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
                        className="bg-blue-500 text-white w-[100px] mx-auto py-1 rounded-lg"
                        onClick={() => handleSubmit()}
                      >
                        Submit
                      </button>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
              <div className="space-y-8 md:w-[47.5%] w-[90%] max-md:mt-[30px]">
                <InfoField
                  fieldName="Username"
                  placeholder="Enter Username"
                  calendar={false}
                  dropdown={false}
                  edit={editMode}
                />
                <InfoField
                  fieldName="City/Region"
                  placeholder="Enter Location"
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
                  edit={editMode}
                />
                <InfoField
                  fieldName="Interests"
                  placeholder="Search"
                  calendar={false}
                  dropdown={true}
                  dropdownOptions={[
                    'Technology',
                    'Art',
                    'Music',
                    'Recreation and Sport',
                    'Environment and Parks',
                    'Community and Culture',
                  ]}
                  edit={editMode}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
