
export default function LandingPage() {
return (
    <section className="flex flex-col items-center justify-between md:flex-row bg-gradient-to-r from-blue-300 to-green-300 py-20 px-12 h-auto">
      
      {/* Left side */}
      <div className="text-center md:text-left max-w-md mb-8 md:mb-0">
        <h1 className="text-xl md:text-6xl font-bold leading-tight text-blue-900 mb-6">
          The Platform<br />
          For Ontario<br />
          Change Makers
        </h1>
        <p className="text-lg text-gray-600 mb-4">
          Your voice matters.<br />
          Make a difference.
        </p>
        <button className="text-lg mt-2 px-6 py-2 bg-black text-white rounded-full  hover:opacity-70 transition">
          Sign In / Up
        </button>
      </div>

      {/* Right side - Image Grid */}
      <div className="grid grid-cols-2 grid-rows-2 gap-4 max-w-lg bg-white p-4 rounded-4xl mx-10">
        <img src="/images/collaboration.png" alt="People collaborating" className="w-full h-full object-cover rounded-lg col-span-2" />
        <img src="/images/city.png" alt="City View 1" className="w-full h-full object-cover rounded-lg" />
        <img src="/images/ontariobuilding.png" alt="City View 2" className="w-full h-full object-cover rounded-lg" />
      </div>
    </section>
  );
}