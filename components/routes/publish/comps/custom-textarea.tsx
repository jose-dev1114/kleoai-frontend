import React, { useState, useEffect, useRef, useCallback } from "react";
import styles from "../publish.module.sass";
import cx from "classnames";
import Button from "@/components/button/button";
import UseKleoIcon from "@/icons/use-kleo.svg";
import { shortenLinks, SupportedSocialPlatforms } from "@/utils/api.service";
import { usePublishStore, useChatStore } from "../../../../store";

const urlShortener = async (
  url: string,
  activateLinkShortning: boolean
): Promise<string> => {
  const shortenedUrl = await shortenLinks({
    url: url,
    activateLinkShortning,
  });
  console.log("Original URL:", url, "Shortened to:", shortenedUrl.url);
  return shortenedUrl.url;
};

// Function to expand a shortened URL back to its original form
const urlExpander = async (shortenedUrl: string): Promise<string> => {
  try {
    // Use the same API endpoint but with activateLinkShortning set to false
    // to get the original URL
    const originalUrl = await shortenLinks({
      url: shortenedUrl,
      activateLinkShortning: false,
    });
    console.log(
      "Shortened URL:",
      shortenedUrl,
      "Expanded to:",
      originalUrl.url
    );
    return originalUrl.url;
  } catch (error) {
    console.error("Error expanding URL:", error);
    // Return the original shortened URL if expansion fails
    return shortenedUrl;
  }
};

// Improved regex pattern to detect valid URLs with proper domain extensions
const urlRegex =
  /(https?:\/\/[a-zA-Z0-9][-a-zA-Z0-9]*(\.[a-zA-Z0-9][-a-zA-Z0-9]*)+(?:\/[^\s]*)?(?=[\s.,!?]|$))/g;

// Regex pattern to detect shortened URLs (kleo.sh links)
const shortUrlRegex =
  /(https?:\/\/(?:kleo\.sh)\/[a-zA-Z0-9-_]+(?=[\s.,!?]|$))/g;

// Cache for storing already shortened URLs to prevent redundant API calls
const urlCache = new Map<string, string>();

// Cache for storing expanded URLs (short URL → original URL)
const expandedUrlCache = new Map<string, string>();

// Maximum number of URLs to process in a single batch
const URL_BATCH_SIZE = 5;

// Function to check if a URL is already shortened
const isShortened = (url: string): boolean => {
  // Check if URL is from our shortener service or already in shortened format
  return url.includes("kleo.sh/");
};

type Props = {
  isCollapsed: boolean;
  cantEdit: () => boolean;
  maxLength: number;
  currentTab: SupportedSocialPlatforms;
  onChange: (newVal: string) => void;
  globalText: string;
  disabled: boolean;
  hideUseKleoBtn?: boolean;
  isThread?: boolean;
  currentEmoji: {
    trigger: boolean;
    emojiString: string | null;
  };
  isActiveThread?: boolean;
  postIndex: number;
  linkShortenEnabled: boolean;
};

const CustomTextArea = ({
  isCollapsed,
  onChange,
  maxLength,
  globalText,
  disabled,
  hideUseKleoBtn,
  isThread,
  currentTab,
  currentEmoji,
  isActiveThread,
  cantEdit,
  postIndex,
  linkShortenEnabled,
}: Props) => {
  const [localText, setLocalText] = useState(globalText);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const { setOverrideTextPrompt } = usePublishStore();
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const pendingTextRef = useRef<string | null>(null);
  const previousLinkShortenEnabledRef = useRef<boolean | undefined>(
    linkShortenEnabled
  );
  const [shorteningStatus, setShorteningStatus] = useState<{
    active: boolean;
    totalLinks: number;
    processedLinks: number;
  }>({
    active: false,
    totalLinks: 0,
    processedLinks: 0,
  });

  useEffect(() => {
    setLocalText(globalText);
  }, [globalText]);

  // Process URLs in batches to avoid overwhelming the API
  const processBatch = useCallback(
    async (
      urls: string[],
      textContent: string,
      shouldShorten: boolean
    ): Promise<{ text: string; processedCount: number }> => {
      let newText = textContent;
      let processed = 0;

      console.log(
        `Processing batch of URLs (${
          shouldShorten ? "shortening" : "expanding"
        }):`,
        urls.length
      );

      // Process URLs in chunks of URL_BATCH_SIZE
      for (let i = 0; i < urls.length; i += URL_BATCH_SIZE) {
        const batchUrls = urls.slice(i, i + URL_BATCH_SIZE);
        const replacements: { original: string; processed: string }[] = [];

        try {
          // Process URLs in parallel but collect results
          const results = await Promise.all(
            batchUrls.map(async (url) => {
              if (shouldShorten) {
                // Skip already shortened URLs when shortening
                if (isShortened(url)) {
                  console.log("URL already shortened, skipping:", url);
                  return null;
                }

                try {
                  // Check cache first
                  if (urlCache.has(url)) {
                    const cachedUrl = urlCache.get(url)!;
                    console.log(
                      "Using cached shortened URL:",
                      url,
                      "->",
                      cachedUrl
                    );
                    processed++;
                    return { original: url, processed: cachedUrl };
                  }

                  // Get shortened URL
                  console.log("Shortening URL:", url);
                  const shortUrl = await urlShortener(url, true);
                  urlCache.set(url, shortUrl); // Cache the result
                  processed++;
                  console.log("Successfully shortened:", url, "->", shortUrl);
                  return { original: url, processed: shortUrl };
                } catch (error) {
                  console.error(`Error shortening URL ${url}:`, error);
                  // Don't replace if there was an error
                  return null;
                }
              } else {
                // Expanding shortened URLs
                if (!isShortened(url)) {
                  console.log("URL is not shortened, skipping:", url);
                  return null;
                }

                try {
                  // Check cache first
                  if (expandedUrlCache.has(url)) {
                    const cachedUrl = expandedUrlCache.get(url)!;
                    console.log(
                      "Using cached expanded URL:",
                      url,
                      "->",
                      cachedUrl
                    );
                    processed++;
                    return { original: url, processed: cachedUrl };
                  }

                  // Get original URL
                  console.log("Expanding shortened URL:", url);
                  const originalUrl = await urlExpander(url);
                  expandedUrlCache.set(url, originalUrl); // Cache the result
                  processed++;
                  console.log("Successfully expanded:", url, "->", originalUrl);
                  return { original: url, processed: originalUrl };
                } catch (error) {
                  console.error(`Error expanding URL ${url}:`, error);
                  // Don't replace if there was an error
                  return null;
                }
              }
            })
          );

          // Filter out nulls and add valid replacements
          results.filter(Boolean).forEach((result) => {
            if (result) replacements.push(result);
          });

          console.log("Replacements for this batch:", replacements);

          // Apply replacements from this batch
          for (const { original, processed } of replacements) {
            // Use a safer replacement strategy with regex to ensure we get exact matches
            const escapedOriginal = original.replace(
              /[.*+?^${}()|[\]\\]/g,
              "\\$&"
            );
            const regex = new RegExp(escapedOriginal, "g");
            const beforeReplace = newText;
            newText = newText.replace(regex, processed);

            // Log if replacement actually happened
            if (beforeReplace !== newText) {
              console.log(`Replaced "${original}" with "${processed}"`);
            } else {
              console.log(
                `Failed to replace "${original}" with "${processed}"`
              );
            }
          }

          // Update status after each batch
          setShorteningStatus((prev) => ({
            ...prev,
            processedLinks: prev.processedLinks + processed,
          }));
        } catch (batchError) {
          console.error("Error processing URL batch:", batchError);
        }
      }

      return { text: newText, processedCount: processed };
    },
    []
  );

  // Function to process URLs in text (shorten or expand)
  const processUrls = useCallback(
    async (text: string): Promise<string> => {
      let newText = text;
      let urlMatches;
      let uniqueUrls;

      if (linkShortenEnabled) {
        // Find all unique URLs to shorten
        urlMatches = Array.from(newText.matchAll(urlRegex));
        if (!urlMatches || urlMatches.length === 0) return text;

        // Extract unique URLs from matches
        uniqueUrls = Array.from(
          new Set(urlMatches.map((match) => match[0]))
        ).filter((url) => !isShortened(url));

        // Set initial status for shortening
        setShorteningStatus({
          active: true,
          totalLinks: uniqueUrls.length,
          processedLinks: 0,
        });

        if (uniqueUrls.length > 0) {
          try {
            // Process all URLs in batches (shorten)
            const result = await processBatch(uniqueUrls, newText, true);
            newText = result.text;
          } catch (error) {
            console.error("Error in URL shortening process:", error);
          } finally {
            // Reset status when done
            setShorteningStatus({
              active: false,
              totalLinks: 0,
              processedLinks: 0,
            });
          }
        }
      } else {
        // Find all shortened URLs to expand
        urlMatches = Array.from(newText.matchAll(shortUrlRegex));
        if (!urlMatches || urlMatches.length === 0) return text;

        // Extract unique shortened URLs from matches
        uniqueUrls = Array.from(new Set(urlMatches.map((match) => match[0])));

        // Set initial status for expanding
        setShorteningStatus({
          active: true,
          totalLinks: uniqueUrls.length,
          processedLinks: 0,
        });

        if (uniqueUrls.length > 0) {
          try {
            // Process all URLs in batches (expand)
            const result = await processBatch(uniqueUrls, newText, false);
            newText = result.text;
          } catch (error) {
            console.error("Error in URL expansion process:", error);
          } finally {
            // Reset status when done
            setShorteningStatus({
              active: false,
              totalLinks: 0,
              processedLinks: 0,
            });
          }
        }
      }

      return newText;
    },
    [linkShortenEnabled, processBatch]
  );

  // Utility function to process text for URL processing
  const processPendingText = useCallback(
    async (textToProcess: string) => {
      if (!textToProcess) return;

      let shouldProcess = false;

      if (linkShortenEnabled) {
        // Check for URLs to shorten
        const urlMatches = Array.from(textToProcess.matchAll(urlRegex));
        if (urlMatches && urlMatches.length > 0) {
          // Only process non-shortened URLs
          const uniqueUrls = Array.from(
            new Set(urlMatches.map((match) => match[0]))
          ).filter((url) => !isShortened(url));

          shouldProcess = uniqueUrls.length > 0;
        }
      } else {
        // Check for shortened URLs to expand
        const shortUrlMatches = Array.from(
          textToProcess.matchAll(shortUrlRegex)
        );
        shouldProcess = shortUrlMatches && shortUrlMatches.length > 0;
      }

      if (!shouldProcess) return;

      try {
        console.log(
          `Processing pending text for URL ${
            linkShortenEnabled ? "shortening" : "expansion"
          }`,
          {
            textToProcess,
          }
        );

        const processedText = await processUrls(textToProcess);

        console.log(
          `Finished URL ${linkShortenEnabled ? "shortening" : "expansion"}`,
          {
            original: textToProcess,
            processed: processedText,
            changed: processedText !== textToProcess,
          }
        );

        if (processedText !== textToProcess) {
          console.log("Text was changed, updating state");
          setLocalText(processedText);
          onChange(processedText);
          pendingTextRef.current = processedText;
        }
      } catch (error) {
        console.error(
          `Error in URL ${linkShortenEnabled ? "shortening" : "expansion"}:`,
          error
        );
      }
    },
    [linkShortenEnabled, onChange, processUrls]
  );

  // Listen for changes to linkShortenEnabled and process existing links when it changes
  useEffect(() => {
    // Process when linkShortenEnabled changes to either true or false
    const shouldProcess =
      previousLinkShortenEnabledRef.current !== linkShortenEnabled &&
      localText &&
      localText.length > 0;

    if (shouldProcess) {
      console.log(
        `Link shortening was ${
          linkShortenEnabled ? "enabled" : "disabled"
        }, processing existing text:`,
        localText
      );
      // Process existing text once
      processPendingText(localText);
    }

    // Always update the ref for next comparison
    previousLinkShortenEnabledRef.current = linkShortenEnabled;

    // Only depend on linkShortenEnabled to prevent loops with localText changes
  }, [linkShortenEnabled, processPendingText]);

  const handleChange = async (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (cantEdit()) return;
    let newText = e.target.value;
    
    // Truncate text if it exceeds the maximum length
    if (newText.length > maxLength) {
      newText = newText.substring(0, maxLength);
    }
    
    // Always update text after potentially truncating
    setLocalText(newText);
    onChange(newText);

    // Store the current text for debounced processing
    pendingTextRef.current = newText;

    // Clear any existing timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Set up debounce for URL processing (2 seconds)
    debounceTimerRef.current = setTimeout(async () => {
      const textToProcess = pendingTextRef.current;
      if (textToProcess !== null) {
        await processPendingText(textToProcess);
      }
      debounceTimerRef.current = null;
    }, 2000);
  };

  const adjustHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  useEffect(() => {
    if (globalText) adjustHeight();
  }, [globalText, currentTab]);

  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (currentEmoji.emojiString) {
      if (isThread && !isActiveThread) return;
      const leftPart =
        localText.slice(0, textareaRef.current?.selectionStart) +
        currentEmoji.emojiString;
      const newText =
        leftPart + localText.slice(textareaRef.current?.selectionStart);
      setLocalText(newText);
      onChange(newText);
      setTimeout(() => {
        textareaRef.current?.setSelectionRange(
          leftPart.length,
          leftPart.length
        );
        textareaRef.current?.focus();
      }, 500);
    }
  }, [currentEmoji.trigger]);

  const handleUseKleo = () => {
    // Set the prompt text
    setOverrideTextPrompt(`Edit post ${postIndex + 1}: `);
    
    // Ensure chat is open
    const { isChatOpen, setChatOpen, setHistoryMode } = useChatStore.getState();
    if (!isChatOpen) {
      setChatOpen(true);
      setHistoryMode(false); // Ensure we're in regular chat mode, not history mode
    }
  };

  // Clean up the debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return (
    <div className={styles.customTextAreaWrapper}>
      <textarea
        ref={textareaRef}
        className={cx(
          styles.textarea,
          isCollapsed ? styles.isCollapsed : styles.nieCollapsed,
          isThread
            ? isCollapsed
              ? styles.isCollapsedThread
              : styles.notCollapsedThread
            : null
        )}
        value={localText}
        onChange={(e) => {
          handleChange(e);
          adjustHeight();
        }}
        disabled={disabled || shorteningStatus.active}
      />

      {localText.length === 0 && (
        <div className={styles.emptyState}>
          <p>Start writing{!hideUseKleoBtn ? " or" : "..."}</p>
          {!hideUseKleoBtn && (
            <Button onClick={handleUseKleo} variant="none" icon={UseKleoIcon}>
              Use Kleo
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default CustomTextArea;
