import { cx } from "class-variance-authority";
import { MessageType } from "./chat";
import KleoAiIcon from "@/icons/kleo-white-logo.svg";
import styles from "./right-bar.module.sass";
import ChatBubbleLottie from "@/lottie/chat-bubble.json";
import { LottieSvg } from "../lottie/lottie";
import DropDownArrow from "../../public/icons/sharp-dropdown.svg";
import { useEffect, useRef } from "react";
import AttachedFileElement from "./attached-file";
import { useRouter } from "next/router";
import toast from "react-hot-toast";

type Props = {
  messages: MessageType[];
  genId: string | null;
  globalPostsLength: number;
};

const hideMessageConditions =
  "I've attached the following images please make a post for each one";

const Messages = ({ messages, genId, globalPostsLength }: Props) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, router.pathname]);

  return (
    <div className={styles.messagesContainer}>
      {messages.map((message, i) => {
        const showReturnToPost =
          message.isSystem &&
          router.pathname !== "/publish/[genId]" &&
          messages.length - 1 === i &&
          genId &&
          !message.isLoading &&
          globalPostsLength;
        return (
          <>
            <div
              key={message.id}
              className={cx(styles.parentMessage, {
                [styles.systemMessage]: message.isSystem,
                [styles.loadingMessage]: message.isLoading,
                [styles.errorMessage]: message.isError,
                [styles.attachedFilesContainer]:
                  message.attachedFiles && !message.isSystem,
                // [styles.messageWithReturnToPost]: showReturnToPost,
              })}
            >
              {message.attachedFiles &&
                message.attachedFiles.map((fileName, i) => {
                  const [name, type] = fileName.split(".");
                  if (type === "pdf") {
                    return (
                      <AttachedFileElement
                        i={fileName}
                        noX
                        inChat={true}
                        key={fileName}
                        handleRemoveAttachedFile={() => {}}
                        attachedFile={{
                          name: fileName,
                          type: type,
                          size: 0,
                          id: "",
                          status: "success",
                          url: undefined,
                        }}
                      />
                    );
                  } else {
                    return (
                      <div
                        key={fileName}
                        className={styles.attachedImage}
                        style={{
                          backgroundImage: `url(${
                            fileName.startsWith("blob")
                              ? fileName
                              : `https://kleoimages.s3.eu-north-1.amazonaws.com/${fileName}`
                          })`,
                        }}
                      ></div>
                    );
                  }
                })}
              {message.isSystem && (
                <div className={styles.kleoAiAvatar}>
                  <KleoAiIcon />
                </div>
              )}

              {message.isLoading ? (
                <div className={styles.loadingSvgContainer}>
                  <LottieSvg
                    color="black"
                    autoPlay
                    loop
                    trigger
                    lottieJson={ChatBubbleLottie}
                  />
                </div>
              ) : message.isError ? (
                <div className={styles.error}>
                  <p>
                    Error: {message.errorContent ?? "Something went wrong..."}
                  </p>
                  <button onClick={message.retryCallback}>retry</button>
                </div>
              ) : message.content === hideMessageConditions ||
                !message.content ? (
                <></>
              ) : (
                <div className={styles.message}>
                  <p>{message.content}</p>
                </div>
              )}
            </div>
            {showReturnToPost ? (
              <div
                onClick={() => {
                  router.push(`/publish/${genId}?isNew=true`);
                }}
                className={styles.returnToPost}
              >
                <DropDownArrow />
                <p>Back to editing</p>
              </div>
            ) : (
              <></>
            )}
          </>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default Messages;
