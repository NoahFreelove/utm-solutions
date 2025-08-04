//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * Profile.tsx
 * User profile management page with editable fields, profile picture upload, and interest selection.
 */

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
import { useAuth } from '@/contexts/AuthContext.tsx';
import Layout from '@/components/Layout.tsx';
import { updateUserProfile, uploadProfilePicture, getValidInterests } from '@/lib/api.ts';

/**
 * Profile Component
 * Comprehensive profile management with editable fields, image upload, and interest selection.
 */
export default function Profile() {
  const user2 = useAuth().user;
  const reloadUserData = useAuth().checkLoggedIn;

  const [user, setUser] = useState(user2 ? JSON.parse(JSON.stringify(user2)) : null);

  const [newEmail, setNewEmail] = useState('');
  const [confirmEmail, setConfirmEmail] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const [profileImg, setProfileImg] = useState<File | null>(null);
  const [imgPreview, setImgPreview] = useState<string | null>(null);

  const [changesMap, setChangesMap] = useState<Map<string, any>>(new Map());
  const [saving, setSaving] = useState(false);

  const [validInterests, setValidInterests] = useState<string[]>([]);

  /**
   * Updates user profile in database with accumulated changes and profile image.
   */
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
      }
      setProfileImg(null);
    }
    if (allSuccess) {
      alert('Profile updated successfully!');
    }
    await reloadUserData();

    setChangesMap(new Map());
    setSaving(false);
  };

  /**
   * Manages profile image preview URL lifecycle.
   */
  useEffect(() => {
    if (!profileImg) {
      setImgPreview(null);
      return;
    }
    const objectUrl = URL.createObjectURL(profileImg);
    setImgPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [profileImg]);

  /**
   * Initializes user data and sets default avatar.
   */
  useEffect(() => {
    const tmp = async () => {
      while (!user2) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
      setUser(JSON.parse(JSON.stringify(user2)));
      setImgPreview(user2.avatarUrl ?? '/images/defaultpfp.png');
    };
    tmp();
  }, []);

  /**
   * Fetches available interests for selection.
   */
  useEffect(() => {
    const tmp = async () => {
      const res = await getValidInterests();
      const cleaned = [];
      for (const interest of res.data) {
        if (interest.name.trim() !== '') {
          cleaned.push(interest.name);
        }
      }
      setValidInterests(cleaned);
    };
    tmp();
  }, []);

  /**
   * Validates email format using regex.
   */
  function checkValidEmail(email: string): boolean {
    const reg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return reg.test(email);
  }

  /**
   * Handles email change validation and updates changes map.
   */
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
    setChangesMap(new Map(changesMap).set('email', newEmail));
    setNewEmail('');
    setConfirmEmail('');
    setDialogOpen(false);
  };

  return (
    <Layout>
      <div className="bg-[#F9F9F9] min-h-screen flex justify-center max-xs:mx-[-20px]">
        <div className="bg-white w-[96%] min-h-screen my-[40px] rounded-2xl shadow-md pb-12">
          <div className="mx-[25px] sssm:mx-[70px] mt-[50px] font-inter">
            {/*<h1 className="text-[26.5px] font-medium text-gray-800">Welcome, {user?.first_name ?? "?"}</h1>*/}
            <div className="flex flex-col lg:flex-row justify-between">
              <div className="flex alg:flex-row flex-col space-x-8 mt-[35px]">
                <div className="relative w-[107px] h-[107px]">
                  {imgPreview && (
                    <img
                      src={imgPreview}
                      alt="Profile Picture"
                      className="h-[80px] w-[80px] alg:min-h-[100px] alg:min-w-[100px] alg:max-h-[100px] alg:max-w-[100px] rounded-full object-cover border border-black top-1 left-0 absolute"
                    />
                  )}
                  {!imgPreview && (
                    <div className="h-[80px] w-[80px] alg:min-h-[100px] alg:min-w-[100px] alg:max-h-[100px] alg:max-w-[100px] rounded-full object-cover border border-black top-1 left-0 absolute" />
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
                  {editMode && (
                    <div className="absolute top-1 right-1 inline-block cursor-pointer bg-blue-100 text-blue-700 items-center flex justify-center p-1 rounded-full">
                      <svg
                        width="25"
                        height="25"
                        viewBox="0 0 25 25"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <g>
                          <rect width="25" height="25" />
                          <path
                            d="M11.4584 4.16668H4.16671C3.61417 4.16668 3.08427 4.38617 2.69357 4.77687C2.30287 5.16757 2.08337 5.69748 2.08337 6.25001V20.8333C2.08337 21.3859 2.30287 21.9158 2.69357 22.3065C3.08427 22.6972 3.61417 22.9167 4.16671 22.9167H18.75C19.3026 22.9167 19.8325 22.6972 20.2232 22.3065C20.6139 21.9158 20.8334 21.3859 20.8334 20.8333V13.5417M19.2709 2.60418C19.6853 2.18978 20.2473 1.95697 20.8334 1.95697C21.4194 1.95697 21.9815 2.18978 22.3959 2.60418C22.8103 3.01858 23.0431 3.58063 23.0431 4.16668C23.0431 4.75273 22.8103 5.31478 22.3959 5.72918L12.5 15.625L8.33337 16.6667L9.37504 12.5L19.2709 2.60418Z"
                            stroke="black"
                          />
                        </g>
                        <defs>
                          <clipPath id="clip0_232_2918">
                            <rect width="25" height="25" fill="white" />
                          </clipPath>
                        </defs>
                      </svg>
                    </div>
                  )}
                  {/* Used chat gpt for this part to figure out how to hide the native "choose file text"*/}
                  <div
                    className={`absolute top-[60px] h-[50px] text-center font-inter bg-blue-500 w-[100px] rounded-[9px] ${
                      editMode ? 'block' : 'hidden'
                    }`}
                    onClick={() => {
                      document.getElementById('profile-img-upload')?.click();
                    }}
                  >
                    <p className="text-white text-[12px] pt-[8px] font-inter hover:cursor-pointer">
                      Add <br />
                      Image
                    </p>
                  </div>
                </div>
                <div className="flex flex-col space-y-3">
                  <h2 className="text-[30px] font-bold">
                    {user?.first_name ?? 'Unknown'} {user?.last_name ?? ''}
                  </h2>
                  <p className="font-inter text-black">{user?.email ?? 'No email provided'}</p>
                  <div className="flex flex-col lg:flex-row gap-[20px] lg:gap-[30px]">
                    <button className="bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 hover:cursor-pointer w-[150px]">
                      <Link to="/strengths">Update strengths</Link>
                    </button>
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                      <DialogTrigger asChild>
                        <button className="bg-orange-500 text-white p-2 rounded-md hover:bg-orange-600 hover:cursor-pointer w-[150px]">
                          Change Email
                        </button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Change Email Address</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">New Email</label>
                            <input
                              type="email"
                              value={newEmail}
                              onChange={(e) => setNewEmail(e.target.value)}
                              className="w-full p-2 border rounded-md"
                              placeholder="Enter new email"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">Confirm Email</label>
                            <input
                              type="email"
                              value={confirmEmail}
                              onChange={(e) => setConfirmEmail(e.target.value)}
                              className="w-full p-2 border rounded-md"
                              placeholder="Confirm new email"
                            />
                          </div>
                          <button
                            onClick={handleSubmit}
                            className="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700"
                          >
                            Update Email
                          </button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </div>
              <div className="mt-[25px] lg:mt-[35px] flex lg:flex-col gap-[15px] lg:gap-[20px]">
                <button
                  className={`font-inter text-[15px] px-[20px] py-[10px] rounded-lg border hover:cursor-pointer ${
                    editMode
                      ? 'bg-[#F56C6C] text-white border-[#F56C6C]'
                      : 'bg-blue-600 text-white border-blue-600'
                  }`}
                  onClick={() => {
                    if (editMode) {
                      setEditMode(false);
                      setChangesMap(new Map());
                    } else {
                      setEditMode(true);
                    }
                  }}
                >
                  {editMode ? 'Cancel' : 'Edit Profile'}
                </button>
                {editMode && (
                  <button
                    className="bg-green-600 text-white px-[20px] py-[10px] rounded-lg font-inter text-[15px] hover:bg-green-700 disabled:opacity-50 hover:cursor-pointer"
                    onClick={updateProfileInDB}
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-[35px]">
              <div className="space-y-[30px]">
                <InfoField
                  type="First Name"
                  val={changesMap.get('first_name') ?? user?.first_name ?? ''}
                  maxLength={50}
                  changeVal={(val) => setChangesMap(new Map(changesMap).set('first_name', val))}
                  editMode={editMode}
                />
                <InfoField
                  type="Last Name"
                  val={changesMap.get('last_name') ?? user?.last_name ?? ''}
                  maxLength={50}
                  changeVal={(val) => setChangesMap(new Map(changesMap).set('last_name', val))}
                  editMode={editMode}
                />
                <InfoField
                  type="Location"
                  val={changesMap.get('region') ?? user?.region ?? ''}
                  maxLength={100}
                  changeVal={(val) => setChangesMap(new Map(changesMap).set('region', val))}
                  editMode={editMode}
                />
                <InfoField
                  type="Anonymous Alias"
                  val={changesMap.get('anonAlias') ?? user?.anonAlias ?? ''}
                  maxLength={30}
                  changeVal={(val) => setChangesMap(new Map(changesMap).set('anonAlias', val))}
                  editMode={editMode}
                />
              </div>
              <div className="space-y-[30px]">
                <div>
                  <h3 className="font-medium mb-2">Language Preference</h3>
                  <div className="flex space-x-4">
                    {editMode ? (
                      <>
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name="language"
                            value="English"
                            checked={user?.language === 'English'}
                            onChange={(e) => {
                              setUser({ ...user, language: e.target.value });
                              setChangesMap(new Map(changesMap).set('language', e.target.value));
                            }}
                            className="mr-2"
                          />
                          English
                        </label>
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name="language"
                            value="French"
                            checked={user?.language === 'French'}
                            onChange={(e) => {
                              setUser({ ...user, language: e.target.value });
                              setChangesMap(new Map(changesMap).set('language', e.target.value));
                            }}
                            className="mr-2"
                          />
                          French
                        </label>
                      </>
                    ) : (
                      <p className="font-inter">{user?.language ?? 'Not set'}</p>
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="font-medium mb-2">Your Interests</h3>
                  {editMode ? (
                    <div className="flex flex-wrap gap-2">
                      {validInterests.map((interest) => (
                        <button
                          key={interest}
                          type="button"
                          onClick={() => {
                            const currentInterests = user?.interests || [];
                            const newInterests = currentInterests.includes(interest)
                              ? currentInterests.filter((i: string) => i !== interest)
                              : [...currentInterests, interest];
                            setUser({ ...user, interests: newInterests });
                            setChangesMap(new Map(changesMap).set('interests', newInterests));
                          }}
                          className={`px-3 py-1.5 rounded-full text-sm font-semibold border-2 cursor-pointer 
                                      ${
                                        user?.interests?.includes(interest)
                                          ? 'bg-blue-800 text-white border-blue-700'
                                          : 'bg-gray-100 text-gray-800 border-gray-300 hover:bg-gray-200'
                                      }`}
                        >
                          {interest}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {user?.interests && user.interests.length > 0 ? (
                        user.interests.map((interest: string, index: number) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                          >
                            {interest}
                          </span>
                        ))
                      ) : (
                        <p className="text-gray-500">No interests selected</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
