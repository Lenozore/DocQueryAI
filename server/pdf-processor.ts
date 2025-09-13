// PDF processing wrapper to handle pdf-parse module loading issues
import fs from "fs";

let pdfParse: any = null;

async function getPdfParse() {
  if (!pdfParse) {
    try {
      // Lazy load pdf-parse only when needed
      pdfParse = (await import("pdf-parse")).default;
    } catch (error) {
      console.error("Failed to load pdf-parse:", error);
      throw new Error("PDF processing is not available");
    }
  }
  return pdfParse;
}

export async function parsePdf(filePath: string): Promise<string> {
  try {
    const parser = await getPdfParse();
    const pdfBuffer = fs.readFileSync(filePath);
    const data = await parser(pdfBuffer);
    return data.text;
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to parse PDF content');
  }
}