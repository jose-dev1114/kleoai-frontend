import { io, Socket } from "socket.io-client";
import { API, API_URL, getUser, validateToken } from "./api.service";
import { resetAllStores, usePublishStore, useUserStore } from "../store";
import toast from "react-hot-toast";
import { capitalizeString } from "./handlers";
import { Commitment, Organization } from "./api.types";
import { toastError, toasters, toastSuccess } from "./toasters";
import { PostStatus } from "@/components/routes/calendar/calendar-helpers";
import { TheSocialsType } from "@/components/routes/publish/publish-helpers";

class SocketsHandlerClient {
  public socket: Socket | null;
  constructor() {
    this.socket = null;
    this.handleLinkSocials = this.handleLinkSocials.bind(this);
  }

  public async init(force?: boolean) {
    if (this.socket && !force) {
      return;
    }

    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }

    await validateToken();

    this.socket = io(API_URL, {
      transports: ["websocket"],
      auth: {
        key: Buffer.from(
          (API.defaults.headers.common["Authorization"] ?? "") as string,
          "utf8"
        ).toString("hex"),
      },
    });

    this.socket.on("connect", () => {
      console.log("Socket connected");
      this.handlePackets();
    });

    this.socket.on("disconnect", () => {
      console.log("Socket disconnected");
    });

    this.socket.on("connect_error", (err) => {
      console.error("Socket connection error:", err);
    });
  }

  private handlePackets() {
    this.socket?.on("socials:link", (data) =>
      this.handleLinkSocials(data, true)
    );
    this.socket?.on("socials:unlink", (data) =>
      this.handleLinkSocials(data, false)
    );

    this.socket?.on(
      "organization:changestatus",
      (data: {
        organizationId?: string;
        postId?: string;
        clusterId?: string;
        newstatus?: string;
        platform?: string;
      }) => {
        // @ts-ignore
        typeof data === "string" && (data = JSON.parse(data.trim()));
        if (
          !data ||
          !data?.organizationId ||
          !data?.postId ||
          !data?.clusterId ||
          !data?.newstatus ||
          !data?.platform
        )
          return;

        let path = document.location.pathname;

        if (path.match(/^\/publish/g)) {
          let state = usePublishStore.getState().globalPosts;

          state = state.map((cluster) =>
            data.platform && cluster.id === data.clusterId
              ? {
                  ...cluster,
                  status: data.newstatus as PostStatus,
                  theSocials: {
                    ...cluster.theSocials,
                    ...(data.platform &&
                    data.platform in cluster.theSocials &&
                    cluster.theSocials[data.platform as keyof TheSocialsType]
                      ? {
                          [data.platform]: {
                            ...cluster.theSocials[
                              data.platform as keyof TheSocialsType
                            ],
                            status: data.newstatus as PostStatus,
                          },
                        }
                      : {}),
                  },
                }
              : cluster
          );

          toastSuccess("Your post has been successfully published");

          usePublishStore.getState().setGlobalPosts((p) => state);
        }

        if (path.match(/^\/calendar/g)) {
          useUserStore.getState().setRefreshToken();
        }
      }
    );

    this.socket?.on(
      "organization:deleted",
      (data: { organizationId?: string }) => {
        // @ts-ignore
        typeof data === "string" && (data = JSON.parse(data.trim()));
        if (!data || !data?.organizationId) return;
        let state = useUserStore.getState().globalUser;
        if (state && data.organizationId !== state.primaryOrganization) {
          useUserStore.getState().setGlobalUser({
            ...state,
            organizations: state.organizations.filter(
              (org) => org.id !== data.organizationId
            ),
          });
          return;
        }
      }
    );

    this.socket?.on(
      "organization:update",
      (data: { organizationId?: string; newdata: Partial<Organization> }) => {
        // @ts-ignore
        typeof data === "string" && (data = JSON.parse(data.trim()));
        if (!data || !data?.organizationId || !data?.newdata) return;
        let state = useUserStore.getState().globalUser;
        if (state && data.organizationId !== state.primaryOrganization) {
          useUserStore.getState().setGlobalUser({
            ...state,
            organizations: state.organizations.map((org) =>
              org.id === data.organizationId ? { ...org, ...data.newdata } as typeof org : org
            ),
          });
          return;
        }
      }
    );

    this.socket?.on(
      "organization:switchprimary",
      (data: { organizationId?: string }) => {
        console.log("Switching primary organization", data);
        // @ts-ignore
        typeof data === "string" && (data = JSON.parse(data.trim()));
        if (!data) return;
        if (!data.organizationId) {
          data.organizationId === null && window.location.reload();
          return;
        }
        let state = useUserStore.getState().globalUser;
        if (
          state &&
          state.organizations.find((o) => o.id === data.organizationId)
        ) {
          if (data.organizationId !== state.primaryOrganization) {
            useUserStore.getState().setGlobalUser({
              ...state,
              primaryOrganization: data.organizationId,
            });
            resetAllStores();
            // toastSuccess("Organization", "Organization switched successfully");
          }
        } else {
          window.location.reload();
        }
      }
    );

    this.socket?.on(
      "organization:addextrachanels",
      (data: { organizationId?: string; fullchannels?: number }) => {
        console.log("Switching primary organization", data);
        // @ts-ignore
        typeof data === "string" && (data = JSON.parse(data.trim()));
        if (
          !data ||
          !data.organizationId ||
          typeof data.fullchannels !== "number"
        )
          return;

        let state = useUserStore.getState().globalUser;
        if (
          state &&
          state.organizations.find((o) => o.id === data.organizationId)
        ) {
          useUserStore.getState().setGlobalUser({
            ...state,
            organizations: state.organizations.map((org) =>
              org.id === data.organizationId
                ? { ...org, channelsLinkLimit: data.fullchannels ?? 0x0 }
                : org
            ),
          });
          toastSuccess(
            "Social channel added",
            "Channels has been added successfully"
          );
        } else {
          window.location.reload();
        }
      }
    );
    this.socket?.on(
      "organization:updateseats",
      (data: { organizationId?: string; fullseats?: number }) => {
        console.log("Switching primary organization", data);
        // @ts-ignore
        typeof data === "string" && (data = JSON.parse(data.trim()));
        if (!data || !data.organizationId || typeof data.fullseats !== "number")
          return;

        let state = useUserStore.getState().globalUser;
        let org = null;
        if (
          state &&
          (org = state.organizations.find(
            (o) => o.id === data.organizationId
          )) &&
          data.fullseats !== org.seats
        ) {
          useUserStore.getState().setGlobalUser({
            ...state,
            organizations: state.organizations.map((org) =>
              org.id === data.organizationId
                ? { ...org, seats: data.fullseats ?? 0x0 }
                : org
            ),
          });

          if (data.fullseats > org.seats) {
            toastSuccess(
              "Add Member",
              "Member seat has been added successfully"
            );
          } else {
            toastSuccess(
              "Team member removed",
              "Member has been successfully removed"
            );
          }
        } else {
          window.location.reload();
        }
      }
    );

    this.socket?.on(
      "organization:addmember",
      async (data: { organizationId?: string; newMember?: number }) => {
        // @ts-ignore
        typeof data === "string" && (data = JSON.parse(data.trim()));
        if (!data || !data.organizationId || typeof data.newMember !== "string")
          return;

        try {
          let state = useUserStore.getState().globalUser;
          if (state && state.id === data.newMember) {
            const fetchUser = await getUser();
            if (fetchUser) {
              useUserStore.getState().setGlobalUser(fetchUser);
            }
          }
        } catch (e) {
          console.log(e);
        }
      }
    );

    this.socket?.on(
      "organization:plan-upgraded",
      (data: { organizationId?: string; newPlan: Commitment }) => {
        // @ts-ignore
        typeof data === "string" && (data = JSON.parse(data.trim()));
        if (!data || !data.organizationId || typeof data.newPlan !== "string")
          return;

        let state = useUserStore.getState().globalUser;
        if (
          state &&
          state.organizations.find((o) => o.id === data.organizationId) &&
          (data.newPlan === "YEARLY" || data.newPlan === "MONTHLY") &&
          data.newPlan !==
            (state.organizations.find((o) => o.id === data.organizationId) as any)
              ?.commitment
        ) {
          useUserStore.getState().setGlobalUser({
            ...state,
            organizations: state.organizations.map((org) =>
              org.id === data.organizationId
                ? { ...org, commitment: data.newPlan } as typeof org
                : org
            ),
          });

          toastSuccess(
            data.newPlan === "YEARLY" ? "Plan Upgraded" : "Plan Downgraded",
            data.newPlan === "YEARLY"
              ? "Your plan has been upgraded to yearly"
              : "Your plan has been downgraded to monthly"
          );
        } else {
          window.location.reload();
        }
      }
    );
    this.socket?.on(
      "organization:subscriptionended",
      (data: { organizationId?: string; newdata?: Partial<Organization> }) => {
        // @ts-ignore
        typeof data === "string" && (data = JSON.parse(data.trim()));
        if (!data || !data.organizationId || typeof data.newdata !== "object")
          return;

        let state = useUserStore.getState().globalUser;
        if (
          state &&
          state.organizations.find((o) => o.id === data.organizationId)
        ) {
          useUserStore.getState().setGlobalUser({
            ...state,
            organizations: state.organizations.map((org) =>
              org.id === data.organizationId ? { ...org, ...data.newdata } as typeof org : org
            ),
          });

          toastError("Subscription Ended", "Your subscription has ended");
        } else {
          window.location.reload();
        }
      }
    );

    this.socket?.on(
      "billing:refreshTokens",
      (data: { organizationId?: string }) => {
        // @ts-ignore
        typeof data === "string" && (data = JSON.parse(data.trim()));
        if (!data || !data.organizationId) return;

        let state = useUserStore.getState().globalUser;
        let orgToUpdate: any = null;

        if (
          state &&
          (orgToUpdate =
            structuredClone(
              state.organizations.find((o) => o.id === data.organizationId)
            ) ?? null)
        ) {
          // Reset to zero
          (orgToUpdate as any).tokensUsed = 0x0;
          (orgToUpdate as any).remainingTokens = 100000;

          useUserStore.getState().setGlobalUser({
            ...state,
            organizations: state.organizations.map((o) =>
              orgToUpdate && o.id === data.organizationId ? orgToUpdate as typeof o : o
            ),
          });

          toastSuccess(
            "Reset Tokens",
            "Your credits has been reseted successfully"
          );
        }
      }
    );

    this.socket?.on("global:refresh", async () => {
      window.location.reload();
    });

    this.socket?.on(
      "global:alert",
      async (data: {
        type: "error" | "success" | "info";
        title: string;
        message: string;
      }) => {
        // @ts-ignore
        typeof data === "string" && (data = JSON.parse(data.trim()));
        if (!data) return;

        if (toasters?.[data.type]) {
          toasters?.[data.type](data.title, data.message);
        }
      }
    );
  }

  private async handleLinkSocials(data: any, linked: boolean) {
    try {
      typeof data === "string" && (data = JSON.parse(data.trim()));
      if (!data || !data?.organizationId) return;

      if (
        data.organizationId !==
        useUserStore.getState().globalUser?.primaryOrganization
      ) {
        return;
      }

      !data?.noNotify &&
        toastSuccess(
          `Social channel ${linked ? "connected" : "disconnected"}`,
          `${capitalizeString(data.platform.toLowerCase())} account ${
            linked ? "connected" : "disconnected"
          } successfully`
        );

      const theUser = await getUser();
      const connectedSocialsByName = theUser.allConnectedSocials?.reduce(
        (acc: any, social: any) => {
          acc[social.socialName] = social;
          return acc;
        },
        {} as Record<string, any>
      );
      useUserStore
        .getState()
        .setGlobalUser({ ...theUser, connectedSocialsByName });
    } catch (e) {
      console.error("Error in handleLinkSocials:", e);
    }
  }
}

export const socketsHandler = new SocketsHandlerClient();
