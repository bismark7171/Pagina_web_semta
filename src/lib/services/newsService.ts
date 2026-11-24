interface GoogleSearchItem {
  title: string;
  link: string;
  snippet: string;
  pagemap?: {
    cse_image?: Array<{ src: string }>;
  };
}

interface GoogleSearchResponse {
  items?: GoogleSearchItem[];
  error?: {
    message: string;
  };
}

export async function getExternalNews() {
  const apiKey = process.env.GOOGLE_SEARCH_API_KEY;
  const searchEngineId = process.env.GOOGLE_SEARCH_ENGINE_ID;

  let news: GoogleSearchItem[] = [];

  if (apiKey && searchEngineId) {
    try {
      const url = new URL("https://www.googleapis.com/customsearch/v1");
      url.searchParams.append("key", apiKey);
      url.searchParams.append("cx", searchEngineId);
      url.searchParams.append("q", 'agroecologia OR "agricultura sostenible" Bolivia');
      url.searchParams.append("num", "3");
      url.searchParams.append("sort", "date");

      const response = await fetch(url.toString(), {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(8000),
      });

      if (response.ok) {
        const data: GoogleSearchResponse = await response.json();
        if (data.items && data.items.length > 0) {
          news = data.items;
        }
      } else {
        // En caso de Rate Exceeded (429) o cuota superada, usamos las noticias locales verificadas sin alertar error
        console.warn(
          `Google Search API status ${response.status}. No se muestran noticias externas.`,
        );
      }
    } catch (error) {
      console.warn("Noticias externas no disponibles:", error);
    }
  }

  return news;
}
