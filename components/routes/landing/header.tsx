import { FC } from "react";
import styles from "./landing.module.scss";
import { LandingButton } from "./button";

const links = [
  {
    label: "Product",
  },
  {
    label: "Pricing",
  },
  {
    label: "About",
  },
  {
    label: "Support",
  },
];

export const LandingHeader: FC = () => {
  return (
    <div className={styles.headerbar}>
      <img
        src="/imgs/black-logo.png"
        alt="Kleo Logo"
        className={styles.kleologo}
      />

      <div className={styles.links}>
        {links.map((link, i) => (
          <a key={i}>{link.label}</a>
        ))}
      </div>

      <LandingButton>Request early access</LandingButton>
    </div>
  );
};
