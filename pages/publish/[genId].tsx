import { ReactNode, useEffect, useRef, useState } from "react";
import Layout from "@/components/layout/layout";
import styles from "@/components/routes/publish/publish.module.sass";
import PublishNavbar from "@/components/routes/publish/comps/publish-navbar";
import GeneratePost from "@/components/routes/publish/comps/generate-post";
import PlusIcon from "@/icons/plus.svg";

import {
  restrictToVerticalAxis,
  restrictToWindowEdges,
} from "@dnd-kit/modifiers";
import { DndContext, closestCenter, DragOverlay } from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useChatStore, useModalStore, usePublishStore, useStylesStore, useUserStore } from "../../store";
import {
  dummyGlobalState,
  formatClusterContainerApiResponse,
  generateRandomString,
  generateSavePostPayload,
  getFirstConnectedSocial,
  TagType,
} from "@/components/routes/publish/publish-helpers";
import Button from "@/components/button/button";
import UploadMediaExternalModal from "@/components/modals/upload-media-modal";
import { DEFAULT_SOCIALS } from "@/lib/utils";
import { useRouter } from "next/router";
import {
  createDraftClusters,
  fetchUserTags,
  generateImagePost,
  getClusterContainer,
  getPinterestBoards,
  savePost,
  scheudlePost,
  SupportedSocialPlatforms,
} from "@/utils/api.service";
import { stopLoading } from "@/utils/loadings";
import PostsPreview from "@/components/modals/posts-preview/posts-preview";
import { toastError, toastSuccess } from "@/utils/toasters";
import MoveToDraftsModal from "@/components/modals/move-to-drafts-modal";
import { handleErrorRequest } from "@/utils/error-handler";
import { Loader2 } from "lucide-react";
import PageHead from "@/components/page-head";
import Head from "next/head";

function PublishPage() {
  const [draggedIndex, setDraggedIndex] = useState<number>(0);
  const [activeId, setActiveId] = useState(null);
  const [selectedCampaignId, setSelectedCampaignId] = useState("");
  const { globalPosts, setGlobalPosts, toBeDelted, setTobeDelted } =
    usePublishStore();
    
    const {setLoading: setStylesLoading ,selectedStyle,selectedDesignStyle,selectedQuality, setSelectedStyle } = useStylesStore()
  const { setShowModal } = useModalStore();
  const allConnectedSocials = useUserStore(
    ({ globalUser }) => globalUser?.allConnectedSocials
  );
  const collapseAll = () => {
    setGlobalPosts((posts) =>
      posts.map((post) => ({ ...post, isCollapsed: true }))
    );
  };

  const [addingPost, setAddingPost] = useState(false);
  const handleAddPost = async () => {
    try {
      setAddingPost(true);
      
      const { ids } = await createDraftClusters(genId as string, 1);
      
      setGlobalPosts((prev) => {
        if (!allConnectedSocials) return [];
        const defaultSocials: any = {};
        allConnectedSocials.forEach(({ socialName }) => {
          defaultSocials[socialName] = {
            ...DEFAULT_SOCIALS.SOCIAL_LEVEL_DEFAULTS,
            ...DEFAULT_SOCIALS[socialName],
            enabled: true,
          };
          if (socialName === "PINTEREST") {
            defaultSocials[socialName].allBoards =
              prev[0]?.theSocials?.[socialName]?.allBoards ?? [];
            defaultSocials[socialName].board =
              prev[0]?.theSocials?.[socialName]?.board ?? "New";
          }
        });

        // Find the latest date among all existing posts
        let latestDate = new Date();
        if (prev.length > 0) {
          // Convert all post dates to Date objects and find the latest
          const postDates = prev.map((post) => new Date(post.date));
          const maxDate = new Date(
            Math.max(...postDates.map((date) => date.getTime()))
          );

          // If we found a valid date, use it as our reference
          if (!isNaN(maxDate.getTime())) {
            latestDate = maxDate;
          }
        }

        // Create a new date that is one day after the latest date
        const nextDayDate = new Date(latestDate);
        nextDayDate.setDate(nextDayDate.getDate() + 1);

        return [
          ...prev,
          {
            ...DEFAULT_SOCIALS.POST_LEVEL_DEFAULTS,
            date: nextDayDate,
            id: ids[0],
            currentTab: getFirstConnectedSocial(
              allConnectedSocials.map((s) => s.socialName)
            ),
            theSocials: defaultSocials,
          },
        ];
      });
      
      
      setAddingPost(false);
   
        } catch (error) {
      setAddingPost(false);
     
      toastError("Failed to add post!", handleErrorRequest(error));
    }
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over?.id && over?.id) {
      setGlobalPosts((prev) => {
        const oldIndex = prev.findIndex((post) => post.id === active.id);
        const newIndex = prev.findIndex((post) => post.id === over.id);
        return arrayMove(prev, oldIndex, newIndex);
      });
    }

    setActiveId(null);
  };

  function handleDragStart(event: any) {
    collapseAll();
    const { active } = event;
    const i = active?.data?.current?.i as number;
    setActiveId(active.id);
    setDraggedIndex(i);
  }
  const router = useRouter();
  const { genId, isNew, only1Cluster, fromHistory } = router.query;
  const [loading, setLoading] = useState(true);

  const loadPinterestBoards = async () => {
    if (allConnectedSocials?.find((s) => s.socialName === "PINTEREST")) {
      const boards = await getPinterestBoards();
      setGlobalPosts((prev) => {
        return prev.map((post) => ({
          ...post,
          theSocials: {
            ...post.theSocials,
            PINTEREST: {
              ...post.theSocials.PINTEREST,
              allBoards: boards ?? [],
            },
          },
        }));
      });
    }
  };

  const loadPosts = async (genId: string, onlyCampaign: boolean = false) => {
    try {
      const data = await getClusterContainer(genId);
      setSelectedCampaignId(data.content.container.compaignId ?? "");
      if (onlyCampaign) return;
      loadPinterestBoards();
      const formattedData = formatClusterContainerApiResponse(
        data,
        (allConnectedSocials || [])?.map(
          ({ socialName }) => socialName
        ) as SupportedSocialPlatforms[]
      );
      if (
        formattedData.some(({ theSocials }) => !Object.keys(theSocials).length)
      ) {
        toastError(
          "Something went wrong..",
          "Could not load the the social posts"
        );
        setLoading(false);
        return router.push("/calendar");
      }
      setGlobalPosts(() => formattedData);
      setLoading(false);
    } catch (e: any) {
      const errMsg = e?.response?.data?.message;
      if ("No cluster container with this id".includes(errMsg)) {
        router.push("/calendar");
      } else {
        toastError(
          "Somethign went wrong",
          errMsg ?? e?.message ?? "Something went wrong"
        );
      } 
    }
  };

  useEffect(() => {
    setSelectedCampaignId("");
    if (!genId || isNew === "true") {
      stopLoading();
      if (isNew === "true") {
        const payload = generateSavePostPayload(globalPosts, []);
        loadPinterestBoards();

        setLoading(false);
        router.replace(`/publish/${genId}`);
        if (globalPosts.every((post) => post.edited === false)) return;

        (async () => {
          try {
            usePublishStore.getState().setSaveLoading(true);
  
            await savePost(genId as string, payload);
            // Note: Image generation is handled separately in handleAddPost for truly new posts
            
          } catch (e) {
            console.log(e);
          }
          usePublishStore.getState().setSaveLoading(false);
        
        })();
      }
      return;
    }
     loadPosts(genId as string);
  }, [genId]);

  const [allTags, setAllTags] = useState<TagType[]>([]);

  const loadTags = async () => {
    const { tags } = await fetchUserTags();
    setAllTags(
      tags.map((t) => ({
        hex: t.color,
        name: t.name,
        id: t.id,
      }))
    );
  };
  const { setChatWidth } = useChatStore();

  useEffect(() => {
    genId &&
      loadPosts(genId as string, true)
        .then(() => {})
        .catch(() => {});
    loadTags();
    setChatWidth(424);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  //debouce to 5 seconds
  const timeoutId = useRef<NodeJS.Timeout | null>(null);
  const isGeneratingImages = useRef<boolean>(false);
  const processedPostIds = useRef<Set<string>>(new Set());
  const previousPostIds = useRef<string[]>([]);
  const [saveAndLoadComplete, setSaveAndLoadComplete] = useState(false);
  const pendingNewPosts = useRef<string[]>([]);
  const [postsGeneratingImages, setPostsGeneratingImages] = useState<Set<string>>(new Set());

  // useEffect to detect new posts and store them for processing
  useEffect(() => {
    const currentPostIds = globalPosts.map(post => post.id);
    const previousIds = previousPostIds.current;
    
    // Find newly added posts
    const newPostIds = currentPostIds.filter(id => !previousIds.includes(id));
    
    if (newPostIds.length > 0) {
      console.log('🆕 Detected new posts, storing for processing after save/load:', newPostIds);
      // Only add to pending if we currently have a selected style
      if (selectedStyle?.id) {
        pendingNewPosts.current = [...pendingNewPosts.current, ...newPostIds];
      } else {
        console.log('⚠️ No selected style, skipping image generation for new posts:', newPostIds);
      }
    }
    
    // Update previous post IDs for next comparison
    previousPostIds.current = currentPostIds;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [globalPosts, selectedStyle?.id]);

  // useEffect to generate images when save and load operations are complete
  useEffect(() => {
    if (!saveAndLoadComplete || !selectedStyle?.id || pendingNewPosts.current.length === 0) return;
    
    console.log('✅ Save and load complete, processing pending posts:', pendingNewPosts.current);
    
    // Filter out posts that already have images or have been processed
    const postsNeedingImages = pendingNewPosts.current.filter(postId => {
      const post = globalPosts.find(p => p.id === postId);
      if (!post) return false;
      
      // Check if post already has images in any social platform
      const hasImages = Object.values(post.theSocials || {}).some((social: any) => 
        social?.photos && social.photos.length > 0
      );
      
      // Only generate if no images and not already processed
      return !hasImages && !processedPostIds.current.has(postId);
    });
    
    if (postsNeedingImages.length > 0) {
      console.log('🎨 Generating images for posts after save/load:', postsNeedingImages);
      
      const handleImageGeneration = async () => {
        await loadPosts(genId as string);
        await generateImagesForNewPosts(postsNeedingImages);
        // Clear pending posts after processing
        pendingNewPosts.current = [];
        setSaveAndLoadComplete(false);
      
      };
      
      handleImageGeneration();
    } else {
      // Clear pending posts even if no images needed
      pendingNewPosts.current = [];
      setSaveAndLoadComplete(false);
    }
  }, [saveAndLoadComplete, globalPosts]);

  // Function to generate images for new posts after save
  const generateImagesForNewPosts = async (newPostIds: string[]) => {
    if (!selectedStyle?.id || newPostIds.length === 0) return;
    
    if (isGeneratingImages.current) {
      console.log('Image generation already in progress, skipping...');
      return;
    }
    
    isGeneratingImages.current = true;
    console.log('🆕 Starting parallel image generation for new posts after save:', newPostIds);
    
    // Set loading state for all posts that will generate images
    setPostsGeneratingImages(prev => {
      const newSet = new Set(prev);
      newPostIds.forEach(id => newSet.add(id));
      return newSet;
    });
    
    // Run all image generations in parallel
    const imageGenerationPromises = newPostIds.map(async (postId) => {
      const generateImageParams = {
        designStyle: selectedDesignStyle.toUpperCase(), 
        quality: selectedQuality.toLowerCase(), 
        styleId: selectedStyle.id, 
        socialPostIds: [postId]
      };

      // First attempt
      try {
        console.log('🎨 Starting image generation for post:', postId);
        const response = await generateImagePost(generateImageParams);
        
        // Check if response indicates out of tokens
        if (response?.showModal === "BUY_TOKENS") {
          console.log('⚠️ Out of AI tokens, showing modal');
          setShowModal("showNoCreditsLeft", true);
          
          // Remove this post from loading state
          setPostsGeneratingImages(prev => {
            const newSet = new Set(prev);
            newSet.delete(postId);
            return newSet;
          });
          
          return { success: false, postId, error: 'Out of tokens' };
        }
        
        console.log('✅ Image generation completed for post:', postId);
        processedPostIds.current.add(postId);
        
        // Remove this post from loading state
        setPostsGeneratingImages(prev => {
          const newSet = new Set(prev);
          newSet.delete(postId);
          return newSet;
        });
        await loadPosts(genId as string);
        return { success: true, postId };
      } catch (error: any) {
        // Check if error response indicates out of tokens
        if (error?.response?.data?.showModal === "BUY_TOKENS") {
          console.log('⚠️ Out of AI tokens (error response), showing modal');
          setShowModal("showNoCreditsLeft", true);
          
          // Remove this post from loading state
          setPostsGeneratingImages(prev => {
            const newSet = new Set(prev);
            newSet.delete(postId);
            return newSet;
          });
          
          return { success: false, postId, error: 'Out of tokens' };
        }
        
        console.warn('⚠️ First attempt failed for post:', postId, 'Retrying...');
        
        // Second attempt (retry)
        try {
          const retryResponse = await generateImagePost(generateImageParams);
          
          // Check if retry response indicates out of tokens
          if (retryResponse?.showModal === "BUY_TOKENS") {
            console.log('⚠️ Out of AI tokens on retry, showing modal');
            setShowModal("showNoCreditsLeft", true);
            
            // Remove this post from loading state
            setPostsGeneratingImages(prev => {
              const newSet = new Set(prev);
              newSet.delete(postId);
              return newSet;
            });
            
            return { success: false, postId, error: 'Out of tokens' };
          }
          
          console.log('✅ Image generation completed on retry for post:', postId);
          processedPostIds.current.add(postId);
          
          // Remove this post from loading state
          setPostsGeneratingImages(prev => {
            const newSet = new Set(prev);
            newSet.delete(postId);
            return newSet;
          });
          await loadPosts(genId as string);
          return { success: true, postId };
        } catch (retryError: any) {
          // Check if retry error response indicates out of tokens
          if (retryError?.response?.data?.showModal === "BUY_TOKENS") {
            console.log('⚠️ Out of AI tokens on retry (error response), showing modal');
            setShowModal("showNoCreditsLeft", true);
            
            // Remove this post from loading state
            setPostsGeneratingImages(prev => {
              const newSet = new Set(prev);
              newSet.delete(postId);
              return newSet;
            });
            
            return { success: false, postId, error: 'Out of tokens' };
          }
          
          console.error('❌ Image generation failed after retry for post:', postId, retryError);
          
          // Remove from loading state even on error
          setPostsGeneratingImages(prev => {
            const newSet = new Set(prev);
            newSet.delete(postId);
            return newSet;
          });
          
          return { success: false, postId, error: retryError };
        }
      }
    });
    
    // Wait for all parallel generations to complete
    const results = await Promise.allSettled(imageGenerationPromises);
    
    // Log results
    const successful = results.filter(result => 
      result.status === 'fulfilled' && result.value.success
    ).length;
    const failed = results.length - successful;
    
    console.log(`🏁 Parallel image generation complete: ${successful} successful, ${failed} failed`);
    
    // Reload posts once after all generations complete
   
    
    isGeneratingImages.current = false;
    // Clear selected style after all generations complete
    setSelectedStyle(null);
  };

  // Centralized function to handle image generation with concurrency protection
  const handleImageGeneration = async (payload: any, newPostIds?: string[]) => {
    if (isGeneratingImages.current) {
      console.log('Image generation already in progress, skipping...');
      return;
    }

    // If specific new post IDs are provided, use those
    // Otherwise, try to identify posts that haven't been processed yet
    let postsToProcess: string[] = [];
    
    if (newPostIds && newPostIds.length > 0) {
      postsToProcess = newPostIds;
    } else {
      // Fallback: identify posts that haven't been processed yet
      const allPostIds = payload.container.map((x: any) => x.id);
      postsToProcess = allPostIds.filter((id: string) => !processedPostIds.current.has(id));
    }
    
    // Only call generateImagePost if there are posts to process and style is selected
    if (postsToProcess.length > 0 && selectedStyle?.id) {
      isGeneratingImages.current = true;
      
      // Iterate through each post individually
      for (const postId of postsToProcess) {
        try {
          console.log('Starting image generation for post:', postId);
          const response = await generateImagePost({
            designStyle: selectedDesignStyle.toUpperCase(), 
            quality: selectedQuality.toLowerCase(), 
            styleId: selectedStyle.id, 
            socialPostIds: [postId] // Single post ID per request
          });
          
          // Check if response indicates out of tokens
          if (response?.showModal === "BUY_TOKENS") {
            console.log('⚠️ Out of AI tokens, showing modal');
            setShowModal("showNoCreditsLeft", true);
            break; // Stop processing remaining posts
          }
          
          // Mark this post as processed
          processedPostIds.current.add(postId);
          console.log('Image generation completed for post:', postId);
        } catch (error: any) {
          // Check if error response indicates out of tokens
          if (error?.response?.data?.showModal === "BUY_TOKENS") {
            console.log('⚠️ Out of AI tokens (error response), showing modal');
            setShowModal("showNoCreditsLeft", true);
            break; // Stop processing remaining posts
          }
          
          console.error('Image generation failed for post:', postId, error);
          // Continue with next post even if this one fails
        }
      }
      
      isGeneratingImages.current = false;
    }
  };

  useEffect(() => {
    if (!globalPosts.some((post) => post.edited === true)) return;
    if (!globalPosts.length) return;
    if (timeoutId.current) clearTimeout(timeoutId.current);
    timeoutId.current = setTimeout(async () => {
      try {
 
        const payload = generateSavePostPayload(globalPosts, toBeDelted);
        usePublishStore.getState().setSaveLoading(true);
        await savePost(genId as string, payload);
        console.log('💾 savePost completed');
        
        setTobeDelted([]);
        // --- reset edited
        setGlobalPosts((prev) =>
          prev.map((post) => ({
            ...post,
            edited: false,
          }))
        );
 
        console.log('📥 loadPosts completed');
        
        // Signal that both save and load are complete
        setSaveAndLoadComplete(true);
      } catch (err: any) {
        const msg =
          err?.response?.data?.error ?? err?.message ?? "Something went wrong";
        // if (msg.includes("is not connected")) {
        //   router.push("/calendar");
        //   router.push("/calendar");
        // }
        toastError("Failed to save posts!", msg);
      }
 
      usePublishStore.getState().setSaveLoading(false);
    }, 500);
  }, [globalPosts]);

  useEffect(() => {
    console.log("triggere effect outside ", selectedCampaignId);
    if (selectedCampaignId) {
      console.log("triggere effect inside", selectedCampaignId);
      const payload = generateSavePostPayload(
        globalPosts,
        [],
        selectedCampaignId === " " ? null : selectedCampaignId
      );

      (async () => {
        try {
          usePublishStore.getState().setSaveLoading(true);
 
          await savePost(genId as string, payload);
          // Note: Image generation is handled separately in handleAddPost for truly new posts
          
    
        } catch (e) {
          console.log(e);
        }
        usePublishStore.getState().setSaveLoading(false);
     
      })();
    }
  }, [selectedCampaignId]);

  // Reference to the bottom of the page for auto-scrolling
  const bottomRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when a new post is added
  // useEffect(() => {
  //   if (fromHistory === "true") {
  //     router.replace(`/publish/${genId}`);
  //     return;
  //   }
  //   if (globalPosts.length > 0) {
  //     bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  //   }
  // }, [globalPosts.length]);
  const [pageLoading, setPageLoading] = useState(false);
  const handleScheduleClick = async (postNow: boolean) => {
    try {
      setPageLoading(true);
      const postedClusters = await scheudlePost(genId as string, postNow);
      for (const clusterId in postedClusters) {
        for (const socialName in postedClusters[clusterId]) {
          const status = postedClusters[clusterId][socialName].status;
          setGlobalPosts((prev) =>
            prev.map((post) => ({
              ...post,
              status: status,
              theSocials: {
                ...post.theSocials,
                [socialName as SupportedSocialPlatforms]: {
                  ...post.theSocials[socialName as SupportedSocialPlatforms],
                  status: status,
                },
              },
            }))
          );
        }
      }
      toastSuccess(
        "Your content is " + (postNow ? " live" : " scheduled"),
        `Your content has been successfully ${
          postNow ? "posted" : "scheduled"
        }.`
      );
      router.push("/calendar");
      setPageLoading(false);
    } catch (err: any) {
      setPageLoading(false);
      const errors = err?.response?.data?.errors;
      if (errors && errors.length) {
        toastError("Failed to schedule posts!", errors[0].error);
      } else {
        toastError("Failed to schedule posts!", handleErrorRequest(err));
      }
    }
  };

  const handleShowAllPosts = () => {
    router.push(`/publish/${genId}`);
  };

  return (
    <>
      <Head>
        <title>Kleo | Publish</title>
      </Head>
      <MoveToDraftsModal onConfirm={() => {}} />
      <PostsPreview />
      <UploadMediaExternalModal />
      <div className={styles.publishPage}>
        {pageLoading && (
          <div style={{ zIndex: 7 }} className={"pageLoading"}>
            <Loader2 className="animate-spin" />
          </div>
        )}
        <PublishNavbar
          selectedCampaignId={selectedCampaignId}
          setSelectedCampaignId={setSelectedCampaignId}
          publishing={pageLoading}
          handleScheduleClick={handleScheduleClick}
          isGeneratingImages={isGeneratingImages.current}
        />
        <DndContext
          // sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          modifiers={[restrictToVerticalAxis, restrictToWindowEdges]}
          onDragStart={handleDragStart}
        >
          <SortableContext
            strategy={verticalListSortingStrategy}
            items={globalPosts.map(({ id }) => id)}
          >
            <div className={styles.genPostsWrapper}>
              {globalPosts.length
                ? only1Cluster
                  ? globalPosts
                      .filter((post) => post.id === only1Cluster)
                      .map((eachPostData) => {
                        const originalIndex = globalPosts.findIndex(
                          (post) => post.id === eachPostData.id
                        );
                        return (
                          <GeneratePost
                            allConnectedSocials={allConnectedSocials}
                            isLoading={false}
                            isDragged={eachPostData.id === activeId}
                            eachPostData={eachPostData}
                            key={eachPostData.id}
                            i={originalIndex}
                            fromCalendar={!!(only1Cluster || fromHistory)}
                            disableTrash={
                              globalPosts.filter(({ archived }) => !archived)
                                .length <= 1
                            }
                            allTags={allTags}
                            loadPosts={() => loadPosts(genId as string)}
                            isGeneratingImages={postsGeneratingImages.has(eachPostData.id)}
                            setPostsGeneratingImages={setPostsGeneratingImages}
                          />
                        );
                      })
                  : globalPosts.map((eachPostData, i) => (
                      <GeneratePost
                        fromCalendar={!!(only1Cluster || fromHistory)}
                        allConnectedSocials={allConnectedSocials}
                        isLoading={false}
                        isDragged={eachPostData.id === activeId}
                        eachPostData={eachPostData}
                        key={eachPostData.id}
                        i={i}
                        disableTrash={
                          globalPosts.filter(({ archived }) => !archived)
                            .length <= 1
                        }
                        allTags={allTags}
                        loadPosts={() => loadPosts(genId as string)}
                        isGeneratingImages={postsGeneratingImages.has(eachPostData.id)}
                        setPostsGeneratingImages={setPostsGeneratingImages}
                      />
                    ))
                : [dummyGlobalState].map((eachPostData: any, i) => (
                    <GeneratePost
                      fromCalendar={!!(only1Cluster || fromHistory)}
                      allTags={allTags}
                      isLoading={true}
                      isDragged={false}
                      eachPostData={eachPostData}
                      key={i}
                      i={i}
                    />
                  ))}
            </div>
          </SortableContext>
          {!loading && (
            <div className={styles.addPostContainer}>
              {!activeId && !only1Cluster && (
                <Button
                  iconCustomSize={[10.7, 10.7]}
                  variant={"none"}
                  onClick={handleAddPost}
                  icon={PlusIcon}
                  disabled={addingPost}
                >
                  {addingPost ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    "Add Post"
                  )}
                </Button>
              )}
              {/* Reference element for auto-scrolling */}
              <div ref={bottomRef} />
            </div>
          )}
          {only1Cluster && globalPosts.length > 1 && (
            <div className={styles.addPostContainer}>
              <Button
                iconCustomSize={[10.7, 10.7]}
                variant={"none"}
                onClick={handleShowAllPosts}
                disabled={addingPost}
              >
                Show All Posts
              </Button>
            </div>
          )}
          <DragOverlay>
            <GeneratePost
              fromCalendar={!!(only1Cluster || fromHistory)}
              allTags={allTags}
              i={draggedIndex}
              isDragged={false}
              isCopy
              eachPostData={globalPosts[draggedIndex]}
            />
          </DragOverlay>
        </DndContext>
      </div>
    </>
  );
}

PublishPage.getLayout = (page: ReactNode) => {
  return <Layout>{page}</Layout>;
};

export default PublishPage;
