import { getArticle, getArticles } from "../../../lib/content.ts";
import { createSocialImage } from "../../../lib/social-image.tsx";

export const alt = "Title of the article";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export const generateStaticParams = async () =>
  (await getArticles()).map(({ slug }) => ({ slug }));

const Image = async ({ params }: { params: Promise<{ slug: string }> }) =>
  createSocialImage((await getArticle((await params).slug))!.title);

export default Image;
