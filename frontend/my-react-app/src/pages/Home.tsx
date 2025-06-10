import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {Link} from "react-router-dom";

const testimonials = [
    {
        quote: "I was able to bring my idea to fruition!",
        name: "Name",
        description: "Description",
        image: "/images/city.png",
    },
    {
        quote: "OPS Brainworks removes all barriers. I feel empowered.",
        name: "Name",
        description: "Description",
        image: "/images/Community.png",
    },
    {
        quote: "Great connecting with other like-minded service workers.",
        name: "Name",
        description: "Description",
        image: "/images/Inclusive.png",
    },
];

export default function LandingPage() {
    return (
        <>
            <Navbar></Navbar>
            <section
                className="flex flex-col items-center justify-between md:flex-row bg-gradient-to-r from-[#c2e9fb] to-[#a1c4fd] py-20 px-12 h-auto">
            
                {/* Left side */}
                <div className="text-center md:text-left max-w-md mb-8 md:mb-0">
                    <h1 className="text-6xl font-bold leading-tight text-blue-900 mb-6">
                        The Platform 
                        For Ontario
                        Change Makers
                    </h1>
                    <p className="text-lg text-gray-600 mb-4">
                        Your voice matters.<br/>
                        Make a difference.
                    </p>
                    <button
                        className="text-lg mt-2 px-6 py-2 bg-black text-white rounded-full  hover:opacity-70 transition">
                        <Link to="/login?tab=login">
                            Sign In / Up
                        </Link>
                    </button>
                </div>

                {/* Right side - Image Grid */}
                <div
                    className="grid grid-cols-2 grid-rows-2 gap-4 max-w-lg bg-white p-4 rounded-4xl ">
                    <img src="/images/collaboration.png"
                         alt="People collaborating"
                         className="w-full h-full object-cover rounded-lg col-span-2"/>
                    <img src="/images/city.png" alt="City View 1"
                         className="w-full h-full object-cover rounded-lg"/>
                    <img src="/images/ontariobuilding.png" alt="City View 2"
                         className="w-full h-full object-cover rounded-lg"/>
                </div>
            </section>


            {/* About */}
            <section id="About" className="bg-white pt-16">
                <h2 className="text-3xl font-bold text-gray-900 mb-12 px-20 md:text-left text-center">About</h2>


                <div
                    className="grid grid-cols-1 md:grid-cols-3 gap-10 px-20 pb-16">
                    {/* Card 1 */}
                    <div className="text-center">
                        <img
                            src="/images/NoBureacacy.png"
                            alt="No Bureaucracy"
                            className="mx-auto rounded-lg mb-4  h-100 w-100 object-cover"
                        />
                        <h3 className="text-xl font-semibold mb-2">No
                            Bureaucracy</h3>
                        <p className="text-gray-600">
                            OPS Brainworks is committed to providing all users
                            with equal opportunities to speak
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
                        <h3 className="text-xl font-semibold mb-2">Community
                            Challenges</h3>
                        <p className="text-gray-600">
                            Start your own community driven challenges or join
                            other challenges to shape the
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
                            All members of Ontario Public Services welcome. We’d
                            love to hear everyone's
                            perspectives.
                        </p>
                    </div>
                </div>
            </section>

            <section id="Contact"
                     className="bg-soft-background p-16 flex flex-col md:flex-row items-center justify-between gap-8">
                {/* Left: Contact Info */}
                <div className="max-w-md">
                    <h2 className="text-3xl font-bold mb-4">Contact</h2>

                    <div className="text-md text-black space-y-3">
                        <p>
                            <a href="mailto:brainworks.support@ontario.ca"
                               className="text-black font-medium underline">
                                brainworks.support@ontario.ca
                            </a>
                            <br/>
                            Email recommendations, feedback, inquiries and
                            concerns.
                        </p>

                        <p>
                            <span className="font-semibold">1234 Addy Toronto, ON</span>
                            <br/>
                            Office open: <br/>
                            Mon-Fri: 9:00 AM – 5:00 PM
                        </p>

                        <p>
                            <span className="font-semibold">905-000-0000</span>
                            <br/>
                            For immediate assistance, speak with one of our
                            customer representatives.
                        </p>
                    </div>
                </div>

                {/* Right: Image */}
                <div className="max-w-sm">
                    <img
                        src="/images/contactimage.png"
                        alt="Customer support"
                        className="w-full rounded-xl shadow-lg object-cover"
                    />
                </div>


            </section>
            <section
                className="bg-white p-16 items-center md:items-start flex flex-col md:justify-start gap-8">
                <h2 className="text-3xl font-bold">Statement from
                    Representative</h2>
                <div className="flex flex-col md:flex-row gap-8 items-center">
                    {/* Right: Image */}
                    <div className="max-w-sm">
                        <img
                            src="/images/johnrep.png"
                            alt="Customer support"
                            className="w-full rounded-xl shadow-lg object-cover"
                        />
                    </div>
                    <div className="text-md text-black space-y-3">
                        <p className="font-semibold">John's Message</p>
                        <p className="max-w-xl">“At OPS Brainworks, we believe
                            that every voice matters. Whether you’re a new
                            employee or a senior leader, your input helps shape
                            the future of Ontario Public Services. Together, we
                            can create more inclusive, effective, and responsive
                            systems that work for everyone. I’m proud to be part
                            of this movement toward positive change.”</p>

                    </div>
                </div>
            </section>


            <section
                className="bg-white p-16 items-center md:items-start flex flex-col md:justify-start gap-8">
                <h2 className="text-3xl font-bold">Testimonials</h2>

                <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-3">
                    {testimonials.map((t, index) => (
                        <div
                            key={index}
                            className="flex flex-col justify-between p-6  rounded-2xl shadow-sm bg-white"
                        >
                            <p className="text-lg font-medium mb-6 leading-relaxed">“{t.quote}”</p>

                            <div className="flex items-center gap-3 mt-auto">
                                <img
                                    src={t.image}
                                    alt={t.name}
                                    className="w-10 h-10 rounded-full object-cover"
                                />
                                <div>
                                    <p className="text-sm font-semibold text-gray-900">{t.name}</p>
                                    <p className="text-sm text-gray-500">{t.description}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

            </section>
            <Footer></Footer>


        </>
    );
}