import Head from "next/head";
import { siteConfig } from "../../site.config";
import { useRouter } from 'next/router';

interface PageHeadProps {
  title?: string;
  description?: string;
  ogImage?: string;
  noIndex?: boolean;
}

export default function PageHead({
  title = "",
  description = "Kleo amplifies your social media presence with AI-powered content creation and automatic publishing, ensuring maximum reach with minimal effort.",
  ogImage = `${siteConfig.site_domain}og.png`,
  noIndex = false,
}: PageHeadProps) {
  const router = useRouter();
  
  // Check if current route is homepage
  const isHomepage = router.pathname === '/' || router.pathname === '';
  
  // Special handling for homepage title
  const pageTitle = isHomepage 
    ? "Kleo - Your AI Social Media Teammate" 
    : (title ? `Kleo | ${title}` : "Kleo");
  
  // Add a unique key to prevent duplicate meta tags - Next.js will only render the last instance of each keyed meta tag
  return (
    <Head>
      {/* Essential tags with unique keys */}
      <title key="title">{pageTitle}</title>
      <meta key="description" name="description" content={description} />
      <meta key="apple-title" name="apple-mobile-web-app-title" content="Kleo" />
      <meta key="keywords" name="keywords" content="Kleo, AI, Social Media, Content Creation, Marketing" />
      <meta key="author" name="author" content="Kleo Team" />
      {noIndex ? 
        <meta key="robots" name="robots" content="noindex, nofollow" /> : 
        <meta key="robots" name="robots" content="index, follow" />
      }
      <link key="canonical" rel="canonical" href={`${siteConfig.site_domain}${router.pathname}`} />
      
      {/* Open Graph with unique keys */}
      <meta key="og:type" property="og:type" content="website" />
      <meta key="og:locale" property="og:locale" content="en_US" />
      <meta key="og:url" property="og:url" content={`${siteConfig.site_domain}${router.pathname}`} />
      <meta key="og:site_name" property="og:site_name" content={siteConfig.site_name} />
      <meta key="og:title" property="og:title" content={pageTitle} />
      <meta key="og:description" property="og:description" content={description} />
      <meta key="og:image" property="og:image" content={ogImage} />
      <meta key="og:image:width" property="og:image:width" content="1200" />
      <meta key="og:image:height" property="og:image:height" content="630" />
      <meta key="og:image:alt" property="og:image:alt" content="Kleo - Your AI Social Media Teammate" />

      {/* Twitter Card with unique keys */}
      <meta key="twitter:card" name="twitter:card" content="summary_large_image" />
      <meta key="twitter:title" name="twitter:title" content={pageTitle} />
      <meta key="twitter:description" name="twitter:description" content={description} />
      <meta key="twitter:image" name="twitter:image" content={ogImage} />
    </Head>
  );
}
