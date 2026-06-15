import pdf from 'pdf-parse/lib/pdf-parse.js';

export const parsePDF = async (pdfBuffer) => {
  try {
    const data = await pdf(pdfBuffer);
    return data.text || '';
  } catch (error) {
    console.error('[pdfParser] Error parsing PDF buffer:', error.message);
    throw new Error('Failed to parse PDF file. Ensure the file is not corrupted.');
  }
};
