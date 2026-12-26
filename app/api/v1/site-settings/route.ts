import { apiSuccess, handleApiFailure } from "@/server/api/response";
import { getPublicSiteSettings } from "@/server/content/public-content";

export async function GET() {
  try {
    return apiSuccess(await getPublicSiteSettings());
  } catch (error) {
    if (error instanceof Error) {
      console.error("Public site settings could not be loaded from PostgreSQL; using an empty setting list.", {
        errorType: error.constructor.name,
      });
      return apiSuccess([]);
    }
    return handleApiFailure(error);
  }
}
