import axios from "axios";
import * as cheerio from "cheerio";

export interface ScrapedNews {
  url: string;
  title: string;
  content: string;
  metaImage?: string;
  source?: string;
}

export async function fetchNewsFromUrl(url: string): Promise<ScrapedNews> {
  try {
    const response = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
      timeout: 10000,
    });

    const html = response.data;
    const $ = cheerio.load(html);

    // Remove scripts, styles, comments
    $("script, style, noscript, nav, header, footer, aside, iframe").remove();

    const title =
      $('meta[property="og:title"]').attr("content") ||
      $("h1").first().text().trim() ||
      $("title").text().trim() ||
      "K-POP News";

    const metaImage =
      $('meta[property="og:image"]').attr("content") || undefined;

    let content = "";
    // Priority to article, main, or content classes
    const articleElements = $("article, [itemprop='articleBody'], .article_body, .news_body, #articleBody");
    if (articleElements.length > 0) {
      content = articleElements.text();
    } else {
      const paragraphs: string[] = [];
      $("p").each((_, el) => {
        const text = $(el).text().trim();
        if (text.length > 25) {
          paragraphs.push(text);
        }
      });
      content = paragraphs.join("\n\n");
    }

    // Clean whitespace
    content = content
      .replace(/\r\n/g, "\n")
      .replace(/\n\s*\n/g, "\n\n")
      .trim();

    if (!content || content.length < 50) {
      // Fallback to body text snippet if paragraphs were too short
      content = $("body").text().replace(/\s+/g, " ").trim().slice(0, 1500);
    }

    return {
      url,
      title,
      content: content.slice(0, 4000), // Limit size for LLM context
      metaImage,
    };
  } catch (error: any) {
    throw new Error(`Failed to scrape news from ${url}: ${error.message}`);
  }
}
