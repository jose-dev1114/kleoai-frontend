let isInitialized = false;

export const initIntercom = async (user: {
  id: string;
  name: string;
  email: string;
  createdAt: number; // must be a Unix timestamp in seconds
  globalDetails: {
    number_of_organizations: number;
    number_of_channels: number;
    org_details: string;
    total_paid: number;
  }
}) => {
  if (typeof window === 'undefined' || isInitialized) return;

  const { default: Intercom } = await import('@intercom/messenger-js-sdk');

  Intercom({
    app_id: 'v9zlol7j',
    user_id: user.id,
    name: user.name,
    email: user.email,
    created_at: user.createdAt,
    hide_default_launcher: true,
    ...user.globalDetails
  });
 

  isInitialized = true;
};

export const showIntercom = () => {
  if (typeof window !== 'undefined' && (window as any).Intercom) {
 
    (window as any).Intercom('show');
  }
};
