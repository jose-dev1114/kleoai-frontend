import { FC, Fragment, ReactNode, useEffect, useRef, useState } from "react";
import Layout from "../components/layout/layout";
import toast from "react-hot-toast";
import { getUser } from "../utils/api.service";
import { useModalStore, useUserStore } from "../store";
import { LandingHeader } from "@/components/routes/landing/header";
import styles from "@/components/routes/pricing/pricing.module.scss";
import stylesm from "@/components/routes/landing/landing.module.scss";
import classNames from "classnames";
import YoutubeIconGrey from "@/icons/socials/youtube-grey.svg";
import FacebookColorIconGrey from "@/icons/socials/facebook-grey.svg";
import XColorIconGrey from "@/icons/socials/x-grey.svg";
import TiktokIconGrey from "@/icons/socials/tiktok-grey.svg";
import PinterestIconGrey from "@/icons/socials/pinterest-grey.svg";
import GoogleColorIconGrey from "@/icons/socials/google-grey.svg";
import LinkedinIconGrey from "@/icons/socials/linkedin-grey.svg";
import ChevronDown from "@/icons/chevron-down.svg";
import ChevronUp from "@/icons/chevron-up.svg";
import InstgramIconGrey from "@/icons/socials/instgram-grey.svg";
import CheckMark from "@/icons/checkmark.svg";
import Minus from "@/icons/minus.svg";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { Navbar } from "@/components/routes/landing/navbar";
import { BackgroundGradientAnimation } from "../@/components/ui/background-gradient-animation";
import { FooterLanding } from "@/components/routes/landing/footer";
import { Switcher } from "@/components/routes/pricing/switcher";
import { Counter } from "@/components/routes/pricing/counter";
import EarlyAccessModal from "@/components/modals/earlyaccess";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import PageHead from '@/components/page-head';

const features = [
  {
    feature: "AI Features",
    list: [
      {
        title: "Credits",
        description: "",
        free: "1,000",
        business: "400,000",
        agency: "Unlimited",
      },
      {
        title: "Kleo AI Assistant",
        description:
          "Set time slots throughout each week for your content to be released",
        free: false,
        business: true,
        agency: true,
      },
      {
        title: "Brand voice",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Image to post",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Link to post",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Hashtag generator",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Auto-tailored posts per channel",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
    ],
  },

  {
    feature: "Publishing & content planning",
    list: [
      {
        title: "Single post creation",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Multi post creation",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Bulk schedualing",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Post Drafting",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Multi-social publishing",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Media gallery",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Multimedia publishing",
        description: "",
        free: true,
        business: true,
        agency: true,
      },

      {
        title: "Built-in image editor",
        description: "",
        free: true,
        business: true,
        agency: true,
      },

      {
        title: "Location tagging",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Campaign tagging",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Digital asset & content library",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Organize tags",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Mentions",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Link shortening",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
    ],
  },

  {
    feature: "Integrations",
    list: [
      {
        title: "Instagram",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "X",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Facebook",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Pinterest",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "LinkedIn",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Tiktok",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Youtube",
        description: "",
        free: true,
        business: true,
        agency: true,
      },

      {
        title: "Business",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
    ],
  },

  {
    feature: "Support",
    list: [
      {
        title: "Support hours",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Live phone support",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Live chat support",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Self-service training recordings",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Onboarding support",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Self-Service Knowledge Base",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Social Media Support",
        description: "",
        free: true,
        business: true,
        agency: true,
      },

      {
        title: "Email Support",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
    ],
  },

  {
    feature: "...",
    list: [
      {
        title: "Collaborative content calendar",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Post Queue",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Multi-profile publishing",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Paid promotion for Facebook & Instagram",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Custom link tracking",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Content sugestion",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Pause all sheduled or queued posts",
        description: "",
        free: true,
        business: true,
        agency: true,
      },

      {
        title: "Optimal time schedualing",
        description: "",
        free: true,
        business: true,
        agency: true,
      },

      {
        title: "Automated feeds publishing",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Instagram grid planning",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Cross-network audience targeting",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Optimal send time in compose",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Advanced publishing permissions",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Approval workflow",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Automated link tracking",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "External approval workflow",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
      {
        title: "Publishing rule builder",
        description: "",
        free: true,
        business: true,
        agency: true,
      },
    ],
  },
];

function Pricing() {
  const setShowModal = useModalStore((state) => state.setShowModal);
  const [plan, setPlan] = useState(0x0);
  const [channels, setChannels] = useState(0x1);
  const [members, setMembers] = useState(0x1);

  const ReturnContent: FC<{
    plan: string | boolean;
  }> = ({ plan }) => {
    switch (typeof plan) {
      case "string":
        return <span>{plan}</span>;
      case "boolean":
        return plan ? (
          <CheckMark className={styles.checkmark} />
        ) : (
          <Minus className={styles.minus} />
        );
      default:
        return null;
    }
  };

  const calculator = (_plan: number) => {
    switch (_plan) {
      case 0x0:
        return channels * 18 + members * 5;
      case 0x1:
        return channels * 18 * (10 / 12) + members * 4.17;
      default:
        return 0x0;
    }
  };

  return (
    <>
    
      <EarlyAccessModal
        className={stylesm.modal}
        classNameP={stylesm.modalPortal}
        classNamePA={stylesm.active}
      />
      <Navbar />
      <div className={styles.pricing}>
        <div className={styles.content}>
          <div className={styles.header}>
            <h1>Plans for everyone’s needs</h1>
            <p>
              Kleo’s AI-first approach revolutionizes your content creation
              process. Effortlessly create, schedule, and post across all major
              social media platforms
            </p>
          </div>

          <div className={styles.switchers}>
            <div className={styles.rpt}>
              <h5>Billing Cycle</h5>
              <Switcher
                options={["Monthly", "Yearly"]}
                onSelect={function (index: number): void {
                  setPlan(index);
                }}
                selectedIndex={plan}
              />
              <span className={styles.note}>
                🎉 Get 2 months free with yearly billing
              </span>
            </div>

            <div className={styles.rpt}>
              <h5>Number of Channels</h5>
              <Counter
                onChange={function (index: number): void {
                  setChannels(index);
                }}
                max={6}
                min={1}
                range={channels}
              />
              <div className={styles.socialsWrap}>
                <div className={styles.socials}>
                  <FacebookColorIconGrey />
                  <XColorIconGrey />
                  <PinterestIconGrey />
                  <GoogleColorIconGrey />
                  <LinkedinIconGrey />
                  <InstgramIconGrey />
                </div>
              </div>
            </div>
            <div className={styles.rpt}>
              <h5>Number of Members</h5>
              <Counter
                onChange={function (index: number): void {
                  setMembers(index);
                }}
                max={99}
                min={1}
                range={members}
              />
              <span className={styles.description}>
                $5/month per additional member
              </span>
            </div>
          </div>

          <p className={styles.description}>
            Prices are displayed USD. Applicable taxes may apply. Current
            pricing is in beta and subject to change.
          </p>

          <div className={styles.pricecontainer}>
            <div className={styles.actioncontent}>
              <div className={styles.tier}>
                <h5>Free</h5>
                <div className={styles.pricecontent}>
                  <h2>$0</h2>
                </div>

                <p>Connect up to 6 channels for free</p>
                <button className={styles.normal}>Get Started</button>
              </div>

              <div className={classNames(styles.tier, styles.active)}>
                <h5>Business</h5>

                <div className={styles.pricecontent}>
                  <h2>
                    $
                    {
                      ~~(plan === 0x0
                        ? 18 * channels + 5 * (members - 1)
                        : 15 * channels + 4.17 * (members - 1))
                    }
                  </h2>
                  <span>
                    /month
                    <br />
                    for {channels} {channels <= 1 ? "channel" : "channels"}
                  </span>
                </div>
                <p>
                  Billed at <span>${~~(calculator(0x1) * 12)}</span> $
                  {~~(calculator(0x0) * 12)} yearly
                </p>
                <button className={styles.gradient}>Try free for 7 days</button>
              </div>

              <div className={styles.tier}>
                <h5>Agency</h5>

                <div className={styles.pricecontent}>
                  <h3 className={styles.tt}>Custom pricing</h3>
                </div>
                <p>
                  Are you an agency? We are always developing custom features
                  for you
                </p>
                <button className={styles.normal}>Get in touch</button>
              </div>
            </div>

            <div className={styles.contentinside}>
              {/* {features.map((featuresList, i) => (
                <div className={styles.flist} key={i}>
                  <h4>{featuresList.feature}</h4>
                  <div className={styles.list}>
                    {featuresList.list.map((ff, j) => (
                      <Fragment key={j}>
                        <div className={styles.fflist}>
                          <div className={styles.left}>
                            <div className={styles.divider}>
                              <h5>{ff.title}</h5>
                              <ChevronDown />
                            </div>
                            {(ff.description.length && (
                              <p>{ff.description}</p>
                            )) ||
                              null}
                          </div>

                          <div className={styles.right}>
                            <div className={styles.answer}>
                              <ReturnContent plan={ff.free} />
                            </div>
                            <div className={styles.answer}>
                              <ReturnContent plan={ff.business} />
                            </div>
                            <div className={styles.answer}>
                              <ReturnContent plan={ff.agency} />
                            </div>
                          </div>
                        </div>
                        <div className={styles.hr} />
                      </Fragment>
                    ))}
                  </div>
                </div>
              ))} */}

              <Accordion type="multiple">
                {features.map((featuresList, i) => (
                  <AccordionItem value={"val-" + i} key={i}>
                    <AccordionTrigger
                      className={classNames(
                        styles.h4,
                        i !== 0x0 && styles.pushit
                      )}
                    >
                      {featuresList.feature}
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className={styles.list}>
                        {featuresList.list.map((ff, j) => (
                          <Fragment key={j}>
                            <div className={styles.fflist}>
                              <div className={styles.left}>
                                <div className={styles.divider}>
                                  <AccordionItem value={i + "l" + j}>
                                    <AccordionTrigger className={styles.h5}>
                                      {ff.title}
                                    </AccordionTrigger>
                                    {(ff.description.length && (
                                      <AccordionContent className={styles.p}>
                                        {ff.description}
                                      </AccordionContent>
                                    )) ||
                                      null}
                                  </AccordionItem>
                                </div>
                              </div>

                              <div className={styles.right}>
                                <div className={styles.answer}>
                                  <ReturnContent plan={ff.free} />
                                </div>
                                <div className={styles.answer}>
                                  <ReturnContent plan={ff.business} />
                                </div>
                                <div className={styles.answer}>
                                  <ReturnContent plan={ff.agency} />
                                </div>
                              </div>
                            </div>
                            {(j !== featuresList.list.length - 1 && (
                              <div className={styles.hr} />
                            )) ||
                              null}
                          </Fragment>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>

          <BackgroundGradientAnimation
            containerClassName={styles.gradientBgcontainer}
            className={styles.earlyaccesscard}
          >
            <h1 className={styles.nmain}>
              Create instant social media content now
            </h1>
            <p>
              Instantly create engaging, AI-tailored posts for your social
              channels. From fresh ideas to rewrites and translations, Kleo
              saves you hours while keeping your content sharp.
            </p>
            <button>Request early access</button>
          </BackgroundGradientAnimation>
        </div>
        <FooterLanding />
      </div>
    </>
  );
}

export default Pricing;
