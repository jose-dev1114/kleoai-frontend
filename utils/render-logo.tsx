//--- Active logos
import ActiveFbIcon from "@/icons/post-cards/active-logos/Facebook.svg";
import ActiveGoogleIcon from "@/icons/post-cards/active-logos/Google.svg";
import ActiveInstaIcon from "@/icons/post-cards/active-logos/Instagram.svg";
import ActiveLinkedinIcon from "@/icons/post-cards/active-logos/LinkedIn.svg";
import ActivePinterestIcon from "@/icons/post-cards/active-logos/Pinterest.svg";
import ActiveXIcon from "@/icons/post-cards/active-logos/X.svg";

//--- Inactive light logos
import InactiveFbIcon from "@/icons/post-cards/inactive-logos/Facebook.svg";
import InactiveGoogleIcon from "@/icons/post-cards/inactive-logos/Google.svg";
import InactiveInstaIcon from "@/icons/post-cards/inactive-logos/Instagram.svg";
import InactiveLinkedinIcon from "@/icons/post-cards/inactive-logos/LinkedIn.svg";
import InactivePinterestIcon from "@/icons/post-cards/inactive-logos/Pinterest.svg";
import InactiveXIcon from "@/icons/post-cards/inactive-logos/X.svg";

//--- Inactive dark logos
import InactiveFbDarkIcon from "@/icons/post-cards/inactive-logos/dark/dar-facebook-icon.svg";
import InactiveGoogleDarkIcon from "@/icons/post-cards/inactive-logos/dark/dar-google-icon.svg";
import InactiveInstaDarkIcon from "@/icons/post-cards/inactive-logos/dark/dar-instagram-icon.svg";
import InactiveLinkedinDarkIcon from "@/icons/post-cards/inactive-logos/dark/dar-linkedin-icon.svg";
import InactivePinterestDarkIcon from "@/icons/post-cards/inactive-logos/dark/dar-pinterest-icon.svg";
import InactiveXDarkIcon from "@/icons/post-cards/inactive-logos/dark/dar-x-icon.svg";

import { SupportedSocialPlatforms } from "./api.service";
function LogoRenderer(
  social: SupportedSocialPlatforms,
  active: boolean,
  dark: boolean = false
) {
  let logo = <></>;
  switch (social) {
    case "INSTAGRAM":
      logo = active ? (
        <ActiveInstaIcon />
      ) : dark ? (
        <InactiveInstaDarkIcon />
      ) : (
        <InactiveInstaIcon />
      );
      break;
    case "FACEBOOK":
      logo = active ? (
        <ActiveFbIcon />
      ) : dark ? (
        <InactiveFbDarkIcon />
      ) : (
        <InactiveFbIcon />
      );
      break;
    case "LINKEDIN":
      logo = active ? (
        <ActiveLinkedinIcon />
      ) : dark ? (
        <InactiveLinkedinDarkIcon />
      ) : (
        <InactiveLinkedinIcon />
      );
      break;
    case "PINTEREST":
      logo = active ? (
        <ActivePinterestIcon />
      ) : dark ? (
        <InactivePinterestDarkIcon />
      ) : (
        <InactivePinterestIcon />
      );
      break;
    case "X":
      logo = active ? (
        <ActiveXIcon />
      ) : dark ? (
        <InactiveXDarkIcon />
      ) : (
        <InactiveXIcon />
      );
      break;
    case "BUSINESS":
      logo = active ? (
        <ActiveGoogleIcon />
      ) : dark ? (
        <InactiveGoogleDarkIcon />
      ) : (
        <InactiveGoogleIcon />
      );
      break;
    default:
      logo = active ? (
        <ActiveGoogleIcon />
      ) : dark ? (
        <InactiveGoogleDarkIcon />
      ) : (
        <InactiveGoogleIcon />
      );
  }
  return logo;
}

export default LogoRenderer;
