
import React from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export const Header: React.FC = () => {
  return (
    <div className="sticky top-0 z-40 pt-8 pb-4">
      <div className="mx-auto w-[930px]">
        <div className="flex flex-col space-y-6 md:flex-row md:items-start md:justify-between md:space-y-0">
          <div>
            <h1 className="text-[20px] font-semibold font-inter text-[#030712] leading-[29px] flex items-center">
              <Link href="/ai-gallery" className="flex items-center gap-2 hover:text-gray-700">
                <ArrowLeft className="h-5 w-5" />
                <span>AI Gallery</span>
              </Link>
              <span className="mx-4 text-gray-500">/</span>
              <span className="text-[16px] font-normal text-gray-600 truncate">My new creation</span>
            </h1>
          </div>
        </div>
      </div>
    </div>
  );
};
