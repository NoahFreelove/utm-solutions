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
import { useState } from 'react';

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
                <div className="h-[100px] w-[100px] rounded-full border border-black ml-[10px]"></div>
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
