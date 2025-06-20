import Layout from '@/components/Layout';
import type { User } from '@/components/types';
import { useEffect, useState } from 'react';
import { getUserById } from '@/lib/api';

export default function UserPage() {

  const [user, setUser] = useState<User | null>(null);

  // on load get user id from url and fetch user data
  useEffect(() => {
    const tmp = async () => {
      const userId = window.location.pathname.split('/').pop();
    if (userId) {
      const res = await getUserById(userId);
      if (res.success) {
        setUser(res.data);
        console.log(res);
      } else {
        console.error(res.message);
      }
    }
  }
  tmp();
  }, []);

  return (
    <Layout>
      <div className="flex justify-center mt-[50px] mb-[20px]">
        {/*  bit of complicated logic which just formats the users first and last name into: FIRST LAST's Profile or FIRST's Profile*/}
        <h1 className="text-5xl font-bold">{(user?.first_name)?? ""}{((user?.last_name === "" || !user?.last_name) ? "'s" : " " + user?.last_name + "'s")} Profile</h1>
      </div>

      <div className="flex justify-center mt-[50px] mb-[20px]">
          <h5>This page is currently a work in progress. Check back later!</h5>
      </div>
    </Layout>
  );
}
