import { siteName } from "../lib/site.ts";
import { createSocialImage } from "../lib/social-image.tsx";

export const alt = `${siteName}'s blog`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const Image = () => createSocialImage(alt);

export default Image;
