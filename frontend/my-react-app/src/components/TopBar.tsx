import { Link } from 'react-router-dom';

export default function Topbar() {
  return (
    <nav className="flex items-center justify-between bg-white px-[66px] border-b border-neutral-300 shadow shadow-neutral-300 h-[120px] w-full z-10 relative">
      {/* OPS logo on left-side of nav */}
      <Link to="/" className="text-left">
        <div className="font-inter font-bold text-[24px]">
          OPS
          <br />
          Brainworks.
        </div>
      </Link>
      {/* Search bar */}
      <div className="flex">
        <input
          className="w-[600px] h-[42px] bg-[#f5f7fa] shadow-sm rounded-3xl pl-6"
          placeholder="Search..."
        />
        <svg
          width="19"
          height="20"
          viewBox="0 0 19 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative left-[-38px] top-[11px]"
        >
          <g clip-path="url(#clip0_150_3313)">
            <path
              d="M9.0333 2.33337C12.8421 2.33337 15.9333 5.42457 15.9333 9.23337C15.9333 13.0422 12.8421 16.1334 9.0333 16.1334C5.2245 16.1334 2.1333 13.0422 2.1333 9.23337C2.1333 5.42457 5.2245 2.33337 9.0333 2.33337ZM9.0333 14.6C11.998 14.6 14.4 12.1981 14.4 9.23337C14.4 6.26791 11.998 3.86671 9.0333 3.86671C6.06783 3.86671 3.66663 6.26791 3.66663 9.23337C3.66663 12.1981 6.06783 14.6 9.0333 14.6ZM15.5385 14.6545L17.7074 16.8226L16.6225 17.9074L14.4544 15.7385L15.5385 14.6545Z"
              fill="#C5CAD2"
            />
          </g>
          <defs>
            <clipPath id="clip0_150_3313">
              <rect
                width="18.4"
                height="18.4"
                fill="white"
                transform="translate(0.599976 0.800049)"
              />
            </clipPath>
          </defs>
        </svg>
      </div>

      <div className="flex space-x-4">
        {/* Notifications icon TEMPORARY POTENTIALLY ONCE FUNCTIONALITY COMES IN*/}
        <svg
          width="40"
          height="40"
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g clip-path="url(#clip0_150_3317)">
            <path
              d="M30 28H10V26H11V19.031C11 14.043 15.03 10 20 10C24.97 10 29 14.043 29 19.031V26H30V28ZM13 26H27V19.031C27 15.148 23.866 12 20 12C16.134 12 13 15.148 13 19.031V26ZM17.5 29H22.5C22.5 29.663 22.2366 30.2989 21.7678 30.7678C21.2989 31.2366 20.663 31.5 20 31.5C19.337 31.5 18.7011 31.2366 18.2322 30.7678C17.7634 30.2989 17.5 29.663 17.5 29Z"
              fill="#374151"
            />
          </g>
          <rect x="16.3694" y="3" width="15.9556" height="16" rx="7.97778" fill="#FF4F4F" />
          <path
            d="M25.8597 6.27273V15H24.0146V8.02415H23.9634L21.9648 9.27699V7.64062L24.1254 6.27273H25.8597Z"
            fill="white"
          />
          <defs>
            <clipPath id="clip0_150_3317">
              <rect width="24" height="24" fill="white" transform="translate(8 8)" />
            </clipPath>
          </defs>
        </svg>
        {/* Profile photo */}
        <div className="flex items-center gap-4">
          <div className="h-[37px] w-[37px] border rounded-full"></div>
        </div>
      </div>
    </nav>
  );
}
