import { useRouter } from 'next/router';
import { startLoading, stopLoading } from '@/utils/loadings';
import { createClusterContainer, createDraftClusters } from '@/utils/api.service';
import { toastError } from '@/utils/toasters';
import { handleErrorRequest } from '@/utils/error-handler';
import { useModalStore, usePublishStore } from '../store';
import { useUserStore } from '../store';
import { DEFAULT_SOCIALS } from '@/lib/utils';

/**
 * Hook to provide post creation functionality throughout the app
 */
export const usePostActions = () => {
  const router = useRouter();
  const { globalUser } = useUserStore();
  const { setShowModal } = useModalStore();
  const { setGlobalPosts, setPostsLoading } = usePublishStore();

  // const handleCreateSinglePost = async (date?: Date, uploadedImage?: any) => {
  //   try {
  //     if (!globalUser?.allConnectedSocials?.length) {
  //       setShowModal("showSocialSettingsModal", true);
  //       return;
  //     }
  //     startLoading();
  //     setPostsLoading(true);
  //     const { clusterContainerId } = await createClusterContainer();
  //     const { ids } = await createDraftClusters(clusterContainerId, 1);
      
  //     setGlobalPosts(() => {
  //       if (!globalUser?.allConnectedSocials) return [];
  //       const defaultSocials: any = {};
  //       globalUser.allConnectedSocials.forEach(({ socialName }: { socialName: string }) => {
  //         defaultSocials[socialName] = {
  //           ...(DEFAULT_SOCIALS as any)[socialName],
  //           enabled: true,
  //         };
  //       });
        
  //       // Create post data with uploaded image if provided
  //       const postData = {
  //         ...DEFAULT_SOCIALS.POST_LEVEL_DEFAULTS,
  //         date: date ?? new Date(),
  //         id: ids[0],
  //         currentTab: globalUser.allConnectedSocials[0].socialName,
  //         theSocials: defaultSocials,
  //       };

  //       // If an image was uploaded, add it to the post data
  //       // if (uploadedImage) {
  //       //   // Add the uploaded image data - you may need to adjust this based on your post data structure
  //       //   (postData as any).uploadedMedia = uploadedImage;
  //       // }

  //       return [postData];
  //     });
      
  //     router.push(`/publish/${clusterContainerId}?isNew=true`);
  //     stopLoading();
  //     setPostsLoading(false);
  //   } catch (err) {
  //     toastError("Failed to create post", handleErrorRequest(err));
  //     stopLoading();
  //     setPostsLoading(false);
  //   }
  // };
  const handleCreateSinglePost = async (date?: Date, uploadedImage?: any) => {
    try {
      console.log('📝 Creating post with image:', uploadedImage);
      if (!globalUser?.allConnectedSocials?.length) {
        setShowModal("showSocialSettingsModal", true);
        return;
      }
      startLoading();
      const { clusterContainerId } = await createClusterContainer();
      const { ids } = await createDraftClusters(clusterContainerId, 1);
      setGlobalPosts(() => {
        if (!globalUser?.allConnectedSocials) return [];
        const defaultSocials: any = {};
        globalUser.allConnectedSocials.forEach(({ socialName }) => {
          defaultSocials[socialName] = {
            ...DEFAULT_SOCIALS.SOCIAL_LEVEL_DEFAULTS,
            ...DEFAULT_SOCIALS[socialName],

            enabled: true,
          };
          if (uploadedImage) {
            // Ensure uploadedImage is a string URL and assign to photos property
            const imageUrl = typeof uploadedImage === 'string' ? uploadedImage : uploadedImage.toString();
            defaultSocials[socialName].photos = [imageUrl];
            console.log(`📸 Added image to ${socialName}:`, imageUrl);
          }
        });
        return [
          {
            ...DEFAULT_SOCIALS.POST_LEVEL_DEFAULTS,
            date: date ?? new Date(),
            id: ids[0],
            currentTab: globalUser.allConnectedSocials[0].socialName,
            theSocials: defaultSocials,
          },
        ];
      });
      router.push(`/publish/${clusterContainerId}?isNew=true`);
      stopLoading();
    } catch (err) {
      toastError("Failed to create post", handleErrorRequest(err));
      stopLoading();
    }
  };
  return {
    handleCreateSinglePost,
  };
};
