import TopBar from '../components/TopBar';

export default function Profile() {
  return (
    <div className="">
      <TopBar />
      <div
        className="bg-[#F9F9F9] w-full flex justify-center"
        style={{ height: 'calc(100vh - 120px)' }}
      >
        <div className="bg-white h-[85%] w-[95%] my-auto rounded-2xl shadow-md">
          <h1 className="ml-[70px] mt-[50px] font-inter text-[25px]">Welcome, First Name</h1>
        </div>
      </div>
    </div>
  );
}
