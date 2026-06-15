import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export const exportToPDF = async (elementId, filename = 'resume.pdf') => {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`[PDF Export] Element with id "${elementId}" not found.`);
    return false;
  }

  try {
    // Temporarily hide elements that shouldn't be printed (like buttons or controls)
    const actionElements = element.querySelectorAll('[data-html2canvas-ignore]');
    actionElements.forEach(el => el.setAttribute('data-html2canvas-ignore', 'true'));

    const canvas = await html2canvas(element, {
      scale: 2.5, // High resolution scale
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 1024 // Set fixed window width to ensure consistent layout structure
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    
    const imgWidth = 210; // A4 width in mm
    const pageHeight = 297; // A4 height in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;

    const pdf = new jsPDF('p', 'mm', 'a4');
    let position = 0;

    // First page
    pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pageHeight;

    // Remaining pages
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;
    }

    pdf.save(filename);
    return true;
  } catch (error) {
    console.error('[PDF Export] Failed to generate PDF:', error);
    return false;
  }
};
