import { Skeleton } from "@/components/ui/skeleton";
import {
  characterMaxLength,
  getMainCityFromTimezone,
} from "../../calendar/calendar-helpers";
import {
  eachSocialPostType,
  GoogleBusinessInfo,
  PostDataType,
} from "../publish-helpers";
import styles from "../publish.module.sass";
import cx from "classnames";
import CustomTextArea from "./custom-textarea";
import AddPhoto from "./add-photo";
import { SupportedSocialPlatforms } from "@/utils/api.service";
import { TimePicker12Demo } from "@/components/date-time-picker/date-time-picker";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import ClickDropdowns from "@/components/dropdown/click-dropdown";
import Button from "@/components/button/button";
import { useEffect, useState } from "react";
import InputWithError from "@/components/input/Input";
type Props = {
  info: eachSocialPostType & GoogleBusinessInfo;
  isLoading: boolean | undefined;
  onChange: (newText: string, emoji?: string, i?: number) => void;
  isCollapsed: boolean;
  notEditible: boolean;
  removePhoto: (photoIndex: number, tab: SupportedSocialPlatforms) => void;
  handleAddPhoto: () => void;
  isDragged: boolean;
  handleTitleChange: (str: string) => void;
  handleSelectbutton: (btnType: string) => void;
  currentEmoji: {
    trigger: boolean;
    emojiString: string | null;
  };
  currentTab: SupportedSocialPlatforms;
  setPost: (updateFn: (post: PostDataType) => PostDataType) => void;
  detectEdit: () => void;
  cantEdit: () => boolean;
};

const SimpleDatePicker = ({
  handleSelect,
  hoursOnly,
  daysOnly,
  date,
}: {
  handleSelect: (date: Date) => void;
  date: Date;
  hoursOnly?: boolean;
  daysOnly?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const _data = date ? new Date(date) : new Date();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <input
          style={{ maxWidth: "200px", cursor: "pointer", textAlign: "start" }}
          readOnly
          className="simple-input"
          value={
            hoursOnly ? format(_data, "h:mm a") : format(_data, "MMMM dd, yyyy")
          }
        />
      </PopoverTrigger>
      <PopoverContent
        style={hoursOnly ? { paddingTop: "12px" } : {}}
        align="start"
        className="w-auto p-0"
      >
        {!hoursOnly && (
          <Calendar
            mode="single"
            selected={_data}
            onSelect={(newDate) => handleSelect(newDate as Date)}
            initialFocus
          />
        )}
        {!daysOnly && (
          <TimePicker12Demo
            setDate={(newDate) => handleSelect(newDate as Date)}
            date={_data}
          />
        )}
        <Button
          onClick={() => setOpen(false)}
          className={"confirmDate"}
          variant="purple"
        >
          Confirm
        </Button>
        <p className={"timezone"}>{getMainCityFromTimezone()}</p>
      </PopoverContent>
    </Popover>
  );
};

const GoogleBusinessControls = ({
  info,
  notEditible,
  isCollapsed,
  isLoading,
  handleAddPhoto,
  removePhoto,
  isDragged,
  handleSelectbutton,
  handleTitleChange,
  onChange,
  currentEmoji,
  currentTab,
  setPost,
  detectEdit,
  cantEdit,
}: Props) => {
  const [value, setValue] = useState("");
  const [tempError, setTempError] = useState("");
  const checkValidity = (link: string) => {
    const urlRegex = /^(https?:\/\/)?([\w\d-]+\.)+[\w-]+(\/[\w- ./?%&=]*)?$/i;
    if (urlRegex.test(link) || !link.length) setTempError("");
    else setTempError("URL is not valid");
  };

  const handleAnyPropChange = (
    field: keyof GoogleBusinessInfo,
    newValue: any
  ) => {
    if (cantEdit()) return;
    setPost((prev) => {
      const clone = { ...prev };
      clone.theSocials.BUSINESS[field] = newValue;
      return clone;
    });
    detectEdit();
  };

  useEffect(() => {
    // there's no whatsnew button in google business
    if (info && (info.button as any) === "WHATS_NEW") {
      handleAnyPropChange("button", "None");
    }
  }, [info.button]);
  console.log(
    info.button?.toLowerCase(),
    info.status,
    info.button?.toLowerCase() !== "none" && info.status === "POSTED"
  );
  return (
    <>
      {info.postType === "OFFER" && (
        <div className={styles.googleBusinessUpperControls}>
          <div className={styles.fieldSet}>
            <label>Offer Title</label>
            <input
              value={info.title}
              onChange={(e) => handleAnyPropChange("title", e.target.value)}
              disabled={notEditible}
              className="simple-input"
              placeholder="Your Offer Title"
            />
          </div>
          <div className={styles.fieldSet}>
            <label>Start Date</label>
            <SimpleDatePicker
              daysOnly
              handleSelect={(date) => handleAnyPropChange("startDate", date)}
              date={info.startDate as Date}
            />
          </div>
          <div className={styles.fieldSet}>
            <label>End Date</label>
            <SimpleDatePicker
              daysOnly
              handleSelect={(date) => handleAnyPropChange("endDate", date)}
              date={info.endDate as Date}
            />
          </div>
          <div
            style={{ justifySelf: "flex-end", gap: "16px" }}
            className={styles.fieldSet}
          >
            <label style={{ minWidth: "auto" }}>More details</label>
            <Switch
              checked={!!info.addTime}
              onChange={() => handleAnyPropChange("addTime", !info.addTime)}
            />
          </div>
          {info.addTime && (
            <>
              <div className={styles.fieldSet}>
                <label>Coupon Code</label>
                <input
                  disabled={notEditible}
                  onChange={(e) =>
                    handleAnyPropChange("couponCode", e.target.value)
                  }
                  value={info.couponCode}
                  className="simple-input"
                  placeholder="Your coupon code"
                />
              </div>
              <div className={styles.fieldSet}>
                <label>Offer Link</label>
                <InputWithError
                  placeholder="Your offer link"
                  value={info.offerLink ?? ""}
                  checkValidity={checkValidity}
                  onChange={(e) =>
                    handleAnyPropChange("offerLink", e.target.value)
                  }
                  disabled={notEditible}
                  errorMessage={tempError}
                />
              </div>
              <div className={cx(styles.fieldSet, styles.textareaFieldset)}>
                <label>Terms & Conditions</label>
                <textarea
                  maxLength={5000}
                  value={info.tos}
                  onChange={(e) => handleAnyPropChange("tos", e.target.value)}
                  disabled={notEditible}
                  className="simple-input simple-textarea"
                  placeholder="Write or paste your Terms & Conditions"
                />
              </div>
            </>
          )}
        </div>
      )}
      {info.postType === "EVENT" && (
        <>
          <div
            className={cx(
              styles.googleBusinessUpperControls,
              styles.googleBusinessUpperControlsEvent
            )}
          >
            <div className={styles.fieldSet}>
              <label>Event Title</label>
              <input
                maxLength={100}
                disabled={notEditible}
                value={info.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="simple-input"
                placeholder="Your Event Title"
              />
            </div>
            <div
              style={{ justifySelf: "flex-end", gap: "16px" }}
              className={styles.fieldSet}
            >
              <label style={{ minWidth: "auto" }}>Add time</label>
              <Switch
                checked={!!info.addTime}
                onChange={() => handleAnyPropChange("addTime", !info.addTime)}
              />
            </div>

            <div className={styles.datescontainer}>
              <div className={styles.leftDates}>
                <div className={styles.fieldSet}>
                  <label>Start Date</label>
                  <SimpleDatePicker
                    daysOnly
                    handleSelect={(date) =>
                      handleAnyPropChange("startDate", date)
                    }
                    date={info.startDate as Date}
                  />
                </div>
                <div className={styles.fieldSet}>
                  <label>End Date</label>
                  <SimpleDatePicker
                    daysOnly
                    handleSelect={(date) =>
                      handleAnyPropChange("endDate", date)
                    }
                    date={info.endDate as Date}
                  />
                </div>
              </div>
              {info.addTime && (
                <>
                  <div className={styles.rightDates}>
                    <div className={styles.fieldSet}>
                      <label>Start Time</label>
                      <SimpleDatePicker
                        hoursOnly
                        handleSelect={(date) =>
                          handleAnyPropChange("startDate", date)
                        }
                        date={info.startDate as Date}
                      />
                    </div>
                    <div className={styles.fieldSet}>
                      <label>End Time</label>
                      <SimpleDatePicker
                        hoursOnly
                        handleSelect={(date) =>
                          handleAnyPropChange("endDate", date)
                        }
                        date={info.endDate as Date}
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
            {info.button?.toLowerCase() === "none" &&
            info.status === "POSTED" ? (
              <></>
            ) : (
              <div className={styles.fieldSet}>
                <label style={{ width: "65px" }}>Button</label>
                <ClickDropdowns
                  width={126}
                  availableValues={[
                    "None",
                    "Book",
                    "Order Online",
                    "Buy",
                    "Learn More",
                    "Sign Up",
                  ]}
                  currentValue={info.button ?? ""}
                  handleSelect={(value) => handleAnyPropChange("button", value)}
                />
              </div>
            )}
            {info.button !== "None" ? (
              <div className={styles.fieldSet}>
                <label>Button Link</label>
                <InputWithError
                  placeholder="Your button link"
                  value={info.buttonLinks ?? ""}
                  checkValidity={checkValidity}
                  onChange={(e) =>
                    handleAnyPropChange("buttonLinks", e.target.value)
                  }
                  disabled={notEditible}
                  errorMessage={tempError}
                />
              </div>
            ) : null}
          </div>
        </>
      )}
      <div className={styles.thirdRow}>
        {/* style={{ minHedight: "400px" }}  */}
        {!isLoading ? (
          <CustomTextArea
            cantEdit={cantEdit}
            currentTab={currentTab}
            currentEmoji={currentEmoji}
            maxLength={characterMaxLength["BUSINESS"]}
            globalText={info.text}
            onChange={onChange}
            isCollapsed={isCollapsed}
            postIndex={0}
            disabled={notEditible}
            linkShortenEnabled={true} // needs to be checked again
          />
        ) : (
          <div className={styles.skeletonContainer}>
            <Skeleton
              style={{ width: "70%", height: "16px" }}
              className={styles.skeleton}
            />
            <Skeleton
              style={{ width: "30%", height: "16px" }}
              className={styles.skeleton}
            />
          </div>
        )}
      </div>
      {info.postType === "WHATS_NEW" && (
        <>
          {info.button?.toLowerCase() === "none" && info.status === "POSTED" ? (
            <></>
          ) : (
            <div className={styles.fieldSet}>
              <label style={{ width: "65px" }}>Button</label>
              <ClickDropdowns
                width={126}
                availableValues={[
                  "None",
                  "Book",
                  "Order Online",
                  "Buy",
                  "Learn More",
                  "Sign Up",
                ]}
                currentValue={
                  info.button
                    ? (info.button as any) === "WHATS_NEW"
                      ? "None"
                      : info.button
                    : ""
                }
                handleSelect={(value) => handleAnyPropChange("button", value)}
              />
            </div>
          )}
          {info.button !== "None" && (info.button as any) !== "WHATS_NEW" && (
            <div className={styles.fieldSet}>
              <label>Button Link</label>
              <InputWithError
                placeholder="Your link"
                value={info.buttonLinks ?? ""}
                checkValidity={checkValidity}
                onChange={(e) =>
                  handleAnyPropChange("buttonLinks", e.target.value)
                }
                disabled={notEditible}
                errorMessage={tempError}
              />
            </div>
          )}
        </>
      )}
      <AddPhoto
        isPosted={info.status === "POSTED"}
        maxImages={info.photos.length >= 1}
        isCollapsed={isCollapsed}
        notEditible={notEditible}
        isLoading={isLoading ?? false}
        photos={info.photos}
        isDragged={isDragged}
        currentTab={"BUSINESS"}
        removePhoto={removePhoto}
        handleAddPhoto={handleAddPhoto}
        // className,
      />
    </>
  );
};
export default GoogleBusinessControls;
