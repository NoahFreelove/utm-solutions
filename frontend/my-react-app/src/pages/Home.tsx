
export default function LandingPage() {
return (
  <>
    <section className="flex flex-col items-center justify-between md:flex-row bg-gradient-to-r from-blue-300 to-green-300 py-20 px-12 h-auto">
      
      {/* Left side */}
      <div className="text-center md:text-left max-w-md mb-8 md:mb-0">
        <h1 className="text-6xl font-bold leading-tight text-blue-900 mb-6">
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
      <div className="grid grid-cols-2 grid-rows-2 gap-4 max-w-lg bg-white p-4 rounded-4xl ">
        <img src="/images/collaboration.png" alt="People collaborating" className="w-full h-full object-cover rounded-lg col-span-2" />
        <img src="/images/city.png" alt="City View 1" className="w-full h-full object-cover rounded-lg" />
        <img src="/images/ontariobuilding.png" alt="City View 2" className="w-full h-full object-cover rounded-lg" />
      </div>
    </section>


    {/* About */}
    <section id="About" className="bg-white pt-16">
      <h2 className="text-3xl font-bold text-gray-900 mb-12 underline px-20 md:text-left text-center">About</h2>


    <div className="grid grid-cols-1 md:grid-cols-3 gap-10 px-20 pb-16">
      {/* Card 1 */}
            <div className="text-center">
              <img
                src="/images/NoBureacacy.png"
                alt="No Bureaucracy"
                className="mx-auto rounded-lg mb-4  h-100 w-100 object-cover"
              />
              <h3 className="text-xl font-semibold mb-2">No Bureaucracy</h3>
              <p className="text-gray-600">
                OPS Brainworks is committed to providing all users with equal opportunities to speak
                out and make big table decisions.
              </p>
            </div>


    
     {/* Card 2 */}
            <div className="text-center">
              <img
                src="/images/Community.png"
                alt="Community Challenges"
                className="mx-auto rounded-lg mb-4 h-100 w-100 object-cover"
              />
              <h3 className="text-xl font-semibold mb-2">Community Challenges</h3>
              <p className="text-gray-600">
                Start your own community driven challenges or join other challenges to shape the
                future of Ontario Public Services
              </p>
            </div>

    {/* Card 3 */}
            <div className="text-center">
              <img
                src="/images/Inclusive.png"
                alt="Inclusive"
                className="mx-auto rounded-lg mb-4 h-100 w-100 object-cover"
              />
              <h3 className="text-xl font-semibold mb-2">Inclusive</h3>
              <p className="text-gray-600">
                All members of Ontario Public Services welcome. We’d love to hear everyone's
                perspectives.
              </p>
            </div>
          </div>
      </section>

</>
  );
}