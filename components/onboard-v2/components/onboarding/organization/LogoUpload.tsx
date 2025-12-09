import React from "react";
import FileUpload from "../../../components/FileUpload";

interface LogoUploadProps {
  setOrgLogo: (file: File | null) => void;
  disabled?: boolean;
}

const LogoUpload: React.FC<LogoUploadProps> = ({
  setOrgLogo,
  disabled = false,
}) => {
  return (
    <div className="pt-1 mb-4">
      <FileUpload
        onChange={setOrgLogo}
        label="Upload Logo"
        disabled={disabled}
      />
    </div>
  );
};

export default LogoUpload;
