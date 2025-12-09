import styles from "./right-bar.module.sass";
import BackArrowIcon from "@/icons/back-arrow.svg";
import HorizontalDotsIcon from "@/icons/post-cards/horizontal-dots.svg";
import { Loader2, PlusIcon, Search } from "lucide-react";
import Tag from "../routes/calendar/calendar-comps/tag";
import { Input } from "@/components/ui/input";
import cx from "classnames";
import React, { useEffect, useState, useRef } from "react";
import CrossSvg from "@/icons/cross.svg";
import { useRouter } from "next/router";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import InfiniteScroll from "react-infinite-scroll-component";

import Button from "@/components/button/button";
import { toastError, toastInfo, toastSuccess } from "@/utils/toasters";
import {
  deleteChats,
  getChats,
  undoDeleteChats,
  updateChat,
} from "@/utils/api.service";
import { ChatStatus } from "@/utils/api.types";
import { Checkbox } from "@/components/ui/checkbox";
import { useModalStore, useUserStore } from "../../store";
import { subscribe, EVENTS } from "@/utils/event-bus";
type Props = {
  onClose: () => void;
  handleChatClicked: (chatId: string) => void;
  handleDeleteCurrentChat: (
    chatIdsConfirmation: string[] | "ALL_CHATS"
  ) => void;
  handleNewChat: () => void;
};

export type ChatHistory = {
  id: string;
  title: string;
  description: string;
  status: ChatStatus;
  date: string;
  isMultiPost: boolean;
  tags: { name: string; hex: string; id: string; index: number }[];
  campaign?: {
    color: string;
    id: string;
    name: string;
  } | null;
};

type EditingState = {
  originalText: string;
  newText: string;
  isEditing: boolean;
  field: "title" | "description" | null;
};

const PAGE_SIZE = 30;

const EachChat = ({
  chat,
  handleChatClicked,
  onChatUpdated,
  onChatDeleted,
  isManageMode = false,
  isSelected = false,
  onSelectChat,
  setDeleteChatModal,
}: {
  chat: ChatHistory;
  handleChatClicked: (chatId: string) => void;
  onChatUpdated: (chatId: string, field: string, content: string) => void;
  onChatDeleted: (chatId: string) => void;
  isManageMode?: boolean;
  isSelected?: boolean;
  onSelectChat?: (chatId: string, selected: boolean) => void;
  setDeleteChatModal: (chatIds: string[] | "ALL_CHATS" | false) => void;
}) => {
  const [editing, setEditing] = useState<EditingState>({
    originalText: "",
    newText: "",
    isEditing: false,
    field: null,
  });
  const [actionsOpened, setActionsOpened] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const editableRef = useRef<HTMLElement>(null);

  // Subscribe to chat deletion events to reset deleting state
  useEffect(() => {
    const handleChatDeleted = (deletedChatIds: string[] | "ALL_CHATS") => {
      if (Array.isArray(deletedChatIds) && deletedChatIds.includes(chat.id)) {
        setDeleting(false);
      } else if (deletedChatIds === "ALL_CHATS") {
        setDeleting(false);
      }
    };

    const unsubscribe = subscribe(EVENTS.CHATS_DELETED, handleChatDeleted);

    return () => {
      unsubscribe();
    };
  }, [chat.id]);

  useEffect(() => {
    if (editing.isEditing && editing.field && editableRef.current) {
      const element = editableRef.current;
      element.focus();

      // Position cursor at the end of the text
      if (
        element instanceof HTMLInputElement ||
        element instanceof HTMLTextAreaElement
      ) {
        const textLength = element.value.length;
        element.setSelectionRange(textLength, textLength);
      }
    }
  }, [editing]);

  const startEditing = (
    field: "title" | "description",
    originalText: string
  ) => {
    setEditing({
      field,
      originalText,
      newText: originalText,
      isEditing: true,
    });
  };

  const cancelEditing = () => {
    setEditing({
      field: null,
      originalText: "",
      newText: "",
      isEditing: false,
    });
  };

  const handleInputChange = (value: string) => {
    console.log(value);
    setEditing((prev) => ({
      ...prev,
      newText: value,
    }));
  };

  const handleContentUpdate = async () => {
    if (!editing.isEditing || !editing.field) return;

    try {
      const { field, newText, originalText } = editing;
      const content = newText.trim();

      // Validation
      if (content.length === 0) {
        throw new Error(
          `${field === "title" ? "Title" : "Description"} cannot be empty`
        );
      }
      if (field === "title" && content.length > 45) {
        throw new Error("Maximum length is 45 characters");
      }
      if (field === "description" && content.length > 96) {
        throw new Error("Maximum length is 96 characters");
      }

      // Reset editing state
      cancelEditing();

      // Call parent handler to update the chat
      onChatUpdated(chat.id, field, content);
    } catch (err: any) {
      toastError(
        "Failed to update chat!",
        err?.response?.data?.message ?? err.message
      );
    }
  };

  return (
    <div
      style={{
        // animation: `bottomTop ${0.2 + i * 0.15}s`,
        background: actionsOpened || isSelected ? "#111827" : undefined,
      }}
      onClick={(e) => {
        if (editing.isEditing) return;

        // In manage mode, clicking the chat item toggles selection
        if (isManageMode) {
          onSelectChat && onSelectChat(chat.id, !isSelected);
          return;
        }

        if ((e.target as HTMLElement).id !== "ignore-click") {
          handleChatClicked(chat.id);
        }
      }}
      className={cx(
        styles.chatHistoryItem,
        isSelected && styles.selectedChatItem
      )}
      key={chat.id}
    >
      <div className={styles.top}>
        {editing.isEditing && editing.field === "title" ? (
          <div className={styles.editingContainer}>
            <input
              type="text"
              ref={editableRef as React.RefObject<HTMLInputElement>}
              className={styles.editingInput}
              value={editing.newText}
              onChange={(e) => handleInputChange(e.target.value)}
              maxLength={45}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleContentUpdate();
                }
                if (e.key === "Escape") {
                  cancelEditing();
                }
              }}
              autoFocus
            />
            <div className={styles.editingActions}>
              <button
                className={styles.saveButton}
                onClick={handleContentUpdate}
              >
                Save
              </button>
              <button className={styles.cancelButton} onClick={cancelEditing}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <h2 className={styles.title}>{chat.title}</h2>
        )}
        {isManageMode ? (
          <div
            id="ignore-click"
            className={styles.checkboxMenu}
            onClick={(e) => {
              e.stopPropagation();
              onSelectChat && onSelectChat(chat.id, !isSelected);
            }}
          >
            <Checkbox
              checked={isSelected}
              className={styles.chatCheckbox}
              id="ignore-click"
            />
          </div>
        ) : (
          <DropdownMenu
            open={actionsOpened}
            onOpenChange={(boolean) => setActionsOpened(boolean)}
          >
            <DropdownMenuTrigger>
              <div
                id="ignore-click"
                style={{
                  background: actionsOpened ? "#1F2937" : undefined,
                }}
                className={styles.menu}
              >
                <HorizontalDotsIcon />
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              style={{
                padding: 0,
                width: "fit-content",
                background: "#030712",
                border: "none",
              }}
              align="end"
            >
              <ul id="ignore-click" className={styles.moreActions}>
                {["Edit Title", "Edit Description", "Delete chat"].map(
                  (action, index) => (
                    <li
                      id="ignore-click"
                      className={cx(
                        styles.eachAction,
                        action === "Delete chat" && styles.deleteAction,
                        deleting && styles.disabledState
                      )}
                      key={index}
                      onClick={() => {
                        if (action === "Edit Title") {
                          setActionsOpened(false);
                          return setTimeout(() => {
                            startEditing("title", chat.title);
                          }, 200);
                        } else if (action === "Edit Description") {
                          setActionsOpened(false);
                          return setTimeout(() => {
                            startEditing("description", chat.description);
                          }, 200);
                        } else if (action === "Delete chat") {
                          setActionsOpened(false);
                          setDeleting(true);
                          // Use the setDeleteChatModal function to open the delete modal with this chat ID
                          setDeleteChatModal([chat.id]);

                          // Set a timeout to reset the deleting state if the modal is closed without deleting
                          setTimeout(() => {
                            // This will reset the state if the user cancels the deletion
                            const modalElement = document.querySelector(
                              ".ReactModal__Overlay"
                            );
                            if (!modalElement) {
                              setDeleting(false);
                            }
                          }, 500);
                        }
                      }}
                    >
                      <span id="ignore-click">
                        {action === "Delete chat" && deleting
                          ? "Deleting..."
                          : action}
                      </span>
                    </li>
                  )
                )}
              </ul>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      {editing.isEditing && editing.field === "description" ? (
        <div className={styles.editingContainer}>
          <textarea
            ref={editableRef as React.RefObject<HTMLTextAreaElement>}
            className={styles.editingTextarea}
            value={editing.newText}
            onChange={(e) => handleInputChange(e.target.value)}
            maxLength={96}
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.ctrlKey) {
                e.preventDefault();
                handleContentUpdate();
              }
              if (e.key === "Escape") {
                cancelEditing();
              }
            }}
            autoFocus
          />
          <div className={styles.editingActions}>
            <button className={styles.saveButton} onClick={handleContentUpdate}>
              Save
            </button>
            <button className={styles.cancelButton} onClick={cancelEditing}>
              Cancel
            </button>
            <small className={styles.editingHint}>
              Press Ctrl+Enter to save
            </small>
          </div>
        </div>
      ) : (
        <p className={styles.description}>{chat.description}</p>
      )}
      <div className={styles.bottom}>
        {Object.keys(chat.status).map((status, i) =>
          (chat.status as any)[status] ? (
            <div
              key={status}
              className={cx(
                styles.status,
                styles[`${status.toLowerCase()}Status`]
              )}
            >
              <p>{status.toLowerCase()}</p>
              <span>{(chat.status as any)[status]}</span>
            </div>
          ) : (
            <React.Fragment key={`empty-${status}`}></React.Fragment>
          )
        )}
        <div className={styles.tags}>
          {chat.tags.map(({ hex, id, index, name }) => (
            <Tag
              hideRemove
              key={id || `${name}-${index}`}
              darkTheme
              hex={hex}
              id={id}
              tagName={name}
              onRemove={() => {}}
            />
          ))}
        </div>
      </div>
      {chat.campaign && (
        <div className={styles.campaignContainer}>
          <div
            className={styles.campaignDot}
            style={{ backgroundColor: chat.campaign.color }}
          />
          <span className={styles.campaignName}>{chat.campaign.name}</span>
        </div>
      )}
    </div>
  );
};

const HistoryChat = ({
  onClose,
  handleChatClicked,
  handleDeleteCurrentChat,
  handleNewChat,
}: Props) => {
  const [chatHistory, setChatHistory] = useState<ChatHistory[]>([]);
  const { globalUser } = useUserStore();
  const [searchedChatHistory, setSearchedChatHistory] = useState<ChatHistory[]>(
    []
  );
  const { setDeleteChatModal } = useModalStore((state) => ({
    setDeleteChatModal: state.setDeleteChatModal,
  }));
  const router = useRouter();
  const { genId } = router.query;

  // Removed unused open state variable
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [hasMore, setHasMore] = useState(true);
  const [pageIndex, setPageIndex] = useState(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isManageMode, setIsManageMode] = useState(false);
  const [selectedChats, setSelectedChats] = useState<string[]>([]);

  const loadChats = async () => {
    try {
      setLoading(true);
      const chats = await getChats(pageIndex, PAGE_SIZE, undefined);
      if (chats.content.length === 0 && pageIndex > 0) {
        setHasMore(false);
      }
      setPageIndex(pageIndex + 1);
      setChatHistory((prev) => [
        ...prev,
        ...chats.content.map((chat) => ({
          id: chat.id,
          title: chat.chatTitle,
          description: chat.chatDescription,
          status: chat.status,
          date: new Date(chat.createdAt).toLocaleDateString(),
          isMultiPost: false,
          tags: [],
          campaign: chat.campaign,
        })),
      ]);
      setLoading(false);
    } catch (err) {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChats();
  }, [globalUser?.primaryOrganization]);

  // Subscribe to chat deletion events
  useEffect(() => {
    const unsubscribe = subscribe(EVENTS.CHATS_DELETED, handleChatsDeleted);

    // Cleanup subscription on component unmount
    return () => {
      unsubscribe();
    };
  }, []);

  const timerId = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => {
    if (timerId.current) clearTimeout(timerId.current);
    if (!search.length) {
      if (timerId.current) setLoading(false);
      setSearchedChatHistory([]);
      return;
    }
    setLoading(true);
    timerId.current = setTimeout(async () => {
      const chats = await getChats(undefined, undefined, search);
      setSearchedChatHistory(
        chats.content.map((chat) => ({
          id: chat.id,
          title: chat.chatTitle,
          description: chat.chatDescription,
          status: chat.status,
          date: new Date(chat.createdAt).toLocaleDateString(),
          isMultiPost: false,
          tags: [],
        }))
      );
      setLoading(false);
    }, 1000);
  }, [search, globalUser?.primaryOrganization]);

  const handleChatUpdate = async (
    chatId: string,
    field: string,
    content: string
  ) => {
    try {
      // Update local state
      const updateChatList = (list: ChatHistory[]) =>
        list.map((chat) =>
          chat.id === chatId ? { ...chat, [field]: content } : chat
        );

      setChatHistory(updateChatList);

      if (searchedChatHistory.length > 0) {
        setSearchedChatHistory(updateChatList);
      }

      // API call
      await updateChat(
        chatId,
        field === "title" ? "chatTitle" : "chatDescription",
        content
      );

      toastSuccess("Chat updated successfully", " ");
    } catch (err: any) {
      toastError(
        "Failed to update chat!",
        err?.response?.data?.message ?? err.message
      );
    }
  };

  const handleChatDelete = async (chatId: string) => {
    try {
      if (deleting) return;
      setDeleting(true);
      await deleteChats([chatId]);
      toastInfo(
        "Chat Deleted successfully",
        "Click undo to undo the deletion",
        "undo",
        async () => {
          const chatData = await undoDeleteChats([chatId]);
          toastSuccess(
            "Chats deleted",
            "The selected chats were successfully removed"
          );
          setChatHistory((prev) => [...prev, chatData]);
        }
      );
      setDeleting(false);

      setChatHistory((prev) => prev.filter((chat) => chat.id !== chatId));

      // Check if the deleted chat is the current one being viewed
      handleDeleteCurrentChat([chatId]);
    } catch (err: any) {
      setDeleting(false);

      toastError("Failed to delete chat!", err.response.data.message);
    }
  };
  const handleSelectChat = (chatId: string, selected: boolean) => {
    if (selected) {
      setSelectedChats((prev) => [...prev, chatId]);
    } else {
      setSelectedChats((prev) => prev.filter((id) => id !== chatId));
    }
  };

  const handleCancelManage = () => {
    setIsManageMode(false);
    setSelectedChats([]);
  };

  const handleDeleteSelected = () => {
    if (selectedChats.length > 0) {
      setDeleteChatModal(selectedChats);
    }
  };

  const handleChatsDeleted = (deletedChatIds: string[] | "ALL_CHATS") => {
    console.log("event for delete chat triggered");
    if (deletedChatIds === "ALL_CHATS") {
      // Clear all chats
      setChatHistory([]);
      setSearchedChatHistory([]);

      // If all chats are deleted and user is in a chat, redirect to calendar
      handleDeleteCurrentChat(deletedChatIds);
    } else if (Array.isArray(deletedChatIds) && deletedChatIds.length > 0) {
      // Remove specific chats
      setChatHistory((prev) =>
        prev.filter((chat) => !deletedChatIds.includes(chat.id))
      );

      if (searchedChatHistory.length > 0) {
        setSearchedChatHistory((prev) =>
          prev.filter((chat) => !deletedChatIds.includes(chat.id))
        );
      }

      // Check if the current genId is among the deleted chats
      handleDeleteCurrentChat(deletedChatIds);

      // Clear selected chats after deletion
      setSelectedChats([]);
      setIsManageMode(false);
    }
  };

  const renderChats = (chats: ChatHistory[]) => {
    return chats.map((chat) => (
      <EachChat
        key={chat.id}
        chat={chat}
        handleChatClicked={handleChatClicked}
        onChatUpdated={handleChatUpdate}
        onChatDeleted={handleChatDelete}
        isManageMode={isManageMode}
        isSelected={selectedChats.includes(chat.id)}
        onSelectChat={handleSelectChat}
        setDeleteChatModal={setDeleteChatModal}
      />
    ));
  };

  return (
    <div style={{ minWidth: "424px" }} className={styles.historyChatContainer}>
      <nav className={styles.nav}>
        <div onClick={onClose} className={styles.navLeft}>
          <BackArrowIcon />
          <p>Back to Kleo AI Assistant</p>
        </div>
        {!isManageMode ? (
          chatHistory.length > 0 ? (
            <DropdownMenu
              open={dropdownOpen}
              onOpenChange={(open) => setDropdownOpen(open)}
            >
              <DropdownMenuTrigger>
                <div
                  className={styles.navRight}
                  style={{
                    background: dropdownOpen ? "#1F2937" : undefined,
                  }}
                >
                  <HorizontalDotsIcon />
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                style={{
                  padding: 0,
                  width: "fit-content",
                  background: "#030712",
                  border: "none",
                }}
                align="end"
              >
                <ul className={styles.moreActions}>
                  {["Manage", "Delete all chats"].map((action, index) => (
                    <li
                      className={cx(
                        styles.eachAction,
                        action === "Delete all chats" && styles.deleteAction
                      )}
                      key={index}
                      onClick={() => {
                        setDropdownOpen(false);
                        if (action === "Delete all chats") {
                          setTimeout(
                            () => setDeleteChatModal("ALL_CHATS"),
                            100
                          );
                        } else if (action === "Manage") {
                          setIsManageMode(true);
                        }
                      }}
                    >
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <></>
          )
        ) : (
          <div className={styles.manageActions}>
            <button
              className={styles.cancelButton}
              onClick={handleCancelManage}
            >
              Cancel
            </button>
            <button
              className={cx(
                styles.deleteButton,
                selectedChats.length === 0 && styles.disabledButton
              )}
              onClick={() => {
                if (selectedChats.length > 0) {
                  handleDeleteSelected();
                }
              }}
              disabled={selectedChats.length === 0}
            >
              Delete
            </button>
          </div>
        )}
      </nav>

      <div className={cx("relative", styles.searchInput)}>
        {search.length ? (
          <CrossSvg onClick={() => setSearch("")} className={styles.cross} />
        ) : (
          <Search className={styles.zoomItem} />
        )}
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          type="text"
          placeholder="Search chats"
          className="pl-8 focus-visible:ring-0 focus-visible:outline-none"
        />
      </div>
      {search.length > 0 ? (
        // SEARCH MODE: Show loader while searching, then show results
        <div id="scrollableDiv" className={styles.chatHistoryList}>
          {loading ? (
            <div className={styles.loadingContainer}>
              <Loader2 className="animate-spin" />
            </div>
          ) : searchedChatHistory.length > 0 ? (
            renderChats(searchedChatHistory)
          ) : (
            <p className={styles.noChatHistory}>
              No chats found for &ldquo;{search}&ldquo;
            </p>
          )}
        </div>
      ) : chatHistory.length > 0 ? (
        // PAGINATED MODE: Show InfiniteScroll with loading when fetching more chats
        <div id="scrollableDiv" className={styles.chatHistoryList}>
          <InfiniteScroll
            dataLength={chatHistory.length}
            next={loadChats}
            hasMore={hasMore}
            loader={
              <div
                style={{ margin: "20px 0" }}
                className={styles.loadingContainer}
              >
                <Loader2 className="animate-spin" />
              </div>
            }
            scrollableTarget="scrollableDiv"
            endMessage={
              <p className={styles.youReachedTheEnd}>
                You have reached the end of the chat history
              </p>
            }
          >
            {renderChats(chatHistory)}
          </InfiniteScroll>
        </div>
      ) : loading ? (
        // LOADING: Show spinner when chatHistory is empty and data is loading
        <div className={styles.loadingContainer}>
          <Loader2 className="animate-spin" />
        </div>
      ) : (
        // NO CHATS: Show a message when there's no chat history and not loading
        <div className={styles.noChatHistory}>
          <h1>You haven&apos;t started a chat</h1>
          <p>Start a new conversation with Kleo to create posts</p>
          <Button
            onClick={() => {
              onClose();
              handleNewChat();
            }}
            btnCustomSize={[36, 236]}
            variant="default"
            icon={PlusIcon}
          >
            New Chat
          </Button>
        </div>
      )}
    </div>
  );
};

export default HistoryChat;
