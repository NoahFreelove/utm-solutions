import TopBar from '../components/TopBar';

export default function Profile() {
  const date = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return (
    <div className="">
      <TopBar />
      <div
        className="bg-[#F9F9F9] w-full flex justify-center"
        style={{ height: 'calc(100vh - 120px)' }}
      >
        <div className="bg-white h-[91%] w-[96%] my-auto rounded-2xl shadow-md">
          <div className="ml-[70px] font-inter">
            <h1 className="mt-[50px] text-[26.5px] underline">Welcome, First Name</h1>
            <h3 className="underline text-[17px] text-gray-500 font-light">{date}</h3>
            <div className="h-[100px] w-[100px] rounded-full border border-black mt-[35px] ml-[10px]"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
