import React from "react";
import CardImages from "./CardImages";
import { ImageStyle as ImageType } from "@/utils/api.types";

interface CardBodyProps {
  id: string;
  isLoading: boolean;
  isSelected: boolean;
  isSaving: boolean;
  isDeletingSelected: boolean;
  isCardDisabled: boolean;
  images?: ImageType[];
}

const CardBody: React.FC<CardBodyProps> = ({
  id,
  isLoading,
  isSelected,
  isSaving,
  isDeletingSelected,
  isCardDisabled,
  images
}) => {
  return (
    <div className={`overflow-hidden rounded-md ${isSelected ? 'ring-2 ring-[#ea384c]' : ''} bg-white shadow-sm transition-all ${!isLoading ? 'group-hover:shadow-md group-hover:translate-y-[-2px]' : ''} ${isSaving || isDeletingSelected || isCardDisabled ? 'opacity-50' : 'opacity-100'} duration-200 relative`}>
      <div className="p-3">
        <CardImages isLoading={isLoading} id={id} images={images} />
      </div>
    </div>
  );
};

export default CardBody;
