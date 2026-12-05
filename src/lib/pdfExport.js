import jsPDF from 'jspdf';
import { normalizeText, generateFilename, formatDateRange, formatMonthYear, formatLocalDate } from './templateMetadata.js';
import { TEMPLATE_CONFIGS } from './templateConfig';
import { trackAction, ACTIONS } from './analytics';

// Convert hex color to RGB array
const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)]
    : [0, 0, 0];
};

const formatUrl = (url, type) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (type === 'linkedin') return `https://linkedin.com/in/${url}`;
  if (type === 'github') return `https://github.com/${url}`;
  return `https://${url}`;
};

// A4 is the resume standard outside North America (including Indonesia).
const PAGE_FORMAT = 'a4';

const createPdf = () =>
  new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: PAGE_FORMAT,
  });

// Document properties show up as the title in PDF viewers and some ATS
// previews; without them the producer string ("jsPDF") is all there is.
const setDocumentInfo = (pdf, { fullName, kind, subject }) => {
  const name = (fullName || '').trim();
  pdf.setProperties({
    title: name ? `${name} - ${kind}` : kind,
    subject: subject || kind,
    author: name,
    creator: 'ATS Maker',
  });
  pdf.setLanguage('en-US');
};

// Make an email address that is already drawn clickable, without changing
// how it looks. (x, baselineY) is where the drawn text starts; drawnText is
// the email itself, or one wrapped line of it in narrow sidebars.
const addMailtoLink = (pdf, email, x, baselineY, fontSize, drawnText = email) => {
  if (!email) return;
  pdf.link(x, baselineY - fontSize * 0.8, pdf.getTextWidth(drawnText), fontSize, {
    url: `mailto:${email}`,
  });
};

// Convert template config to colors object for PDF generation
const getTemplateConfig = (templateId) => {
  const template = TEMPLATE_CONFIGS[templateId] || TEMPLATE_CONFIGS.classic;
  return {
    id: template.id,
    text: hexToRgb(template.text),
    textDark: hexToRgb(template.textDark),
    textMuted: hexToRgb(template.textMuted),
    textLight: hexToRgb(template.textLight || '#9ca3af'),
    accent: hexToRgb(template.accentColor),
    headerAlign: template.headerStyle === 'centered' ? 'center' : 'left',
    layout: template.layout || 'single-column',
    sectionStyle: template.sectionStyle,
    bulletStyle: template.bulletStyle,
    nameSize: parseInt(template.nameSize, 10) || 22,
    fontFamily: template.fontFamily || 'times',
    sectionTitleSize: parseInt(template.sectionTitleSize, 10) || 11,
    borderWidth: parseFloat(template.borderWidth) || 1,
    border: hexToRgb(template.border || '#cccccc'),
    borderDark: hexToRgb(template.borderDark || '#000000'),
    sidebarWidth: template.sidebarWidth ? parseFloat(template.sidebarWidth) / 100 : 0.25,
    sidebarBg: template.sidebarBg ? hexToRgb(template.sidebarBg) : [243, 244, 246],
  };
};

// WinAnsiEncoding-safe bullet characters for standard PDF fonts
const getBulletChar = (bulletStyle) => {
  switch (bulletStyle) {
    case 'arrow':
      return '>';
    case 'dash':
      return '-';
    default:
      return '\u2022';
  }
};

// ATS-friendly PDF export using native text rendering (small file size, selectable text)
export const exportToPDF = async (element, filename = 'resume.pdf', resumeData) => {
  try {
    if (!resumeData) {
      throw new Error('Resume data not provided');
    }

    const { personalInfo = {}, template = 'classic' } = resumeData;
    const config = getTemplateConfig(template);

    const pdf = createPdf();
    setDocumentInfo(pdf, { fullName: personalInfo.fullName, kind: 'Resume' });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    if (config.layout === 'sidebar') {
      renderSidebarLayout(pdf, resumeData, config, pageWidth, pageHeight);
    } else if (config.layout === 'two-column') {
      renderTwoColumnLayout(pdf, resumeData, config, pageWidth, pageHeight);
    } else {
      renderSingleColumnLayout(pdf, resumeData, config, pageWidth, pageHeight);
    }

    const generatedFilename = generateFilename(
      personalInfo.fullName || (filename || 'Resume').replace(/\.pdf$/i, ''),
      '',
      'pdf'
    );
    pdf.save(generatedFilename);

    trackAction(ACTIONS.PDF_EXPORT, { type: 'resume', template });

    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Failed to generate PDF: ' + error.message);
  }
};

// ============ SIDEBAR LAYOUT RENDERER ============
const renderSidebarLayout = (pdf, resumeData, config, pageWidth, pageHeight) => {
  const {
    personalInfo = {},
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    languages = [],
    links = [],
    customSections = [],
  } = resumeData;

  const sidebarWidth = pageWidth * config.sidebarWidth;
  const mainWidth = pageWidth - sidebarWidth;
  const marginTop = 40;
  const marginBottom = 50;
  const padding = 20;
  const bulletChar = getBulletChar(config.bulletStyle);

  const drawSidebarBackground = () => {
    pdf.setFillColor(...config.sidebarBg);
    pdf.rect(0, 0, sidebarWidth, pageHeight, 'F');
    pdf.setDrawColor(...config.border);
    pdf.setLineWidth(0.5);
    pdf.line(sidebarWidth, 0, sidebarWidth, pageHeight);
  };

  drawSidebarBackground();

  let sidebarPage = 1;
  let mainPage = 1;
  let maxPage = 1;
  let sidebarY = marginTop;
  let mainY = marginTop;

  const wrapText = (text, maxWidth, fontSize) => {
    pdf.setFontSize(fontSize);
    return pdf.splitTextToSize(text, maxWidth);
  };

  const checkSidebarPageOverflow = (neededHeight = 14) => {
    if (sidebarY + neededHeight > pageHeight - marginBottom) {
      sidebarPage += 1;
      if (sidebarPage > maxPage) {
        pdf.addPage();
        maxPage = sidebarPage;
        drawSidebarBackground();
      } else {
        pdf.setPage(sidebarPage);
      }
      sidebarY = marginTop;
      return true;
    }
    return false;
  };

  const checkMainPageOverflow = (neededHeight = 15) => {
    if (mainY + neededHeight > pageHeight - marginBottom) {
      mainPage += 1;
      if (mainPage > maxPage) {
        pdf.addPage();
        maxPage = mainPage;
        drawSidebarBackground();
      } else {
        pdf.setPage(mainPage);
      }
      mainY = marginTop;
      return true;
    }
    return false;
  };

  const drawSidebarSectionTitle = (title, x) => {
    checkSidebarPageOverflow(24);
    pdf.setFont(config.fontFamily, 'bold');
    pdf.setFontSize(9);
    pdf.setTextColor(...config.accent);
    pdf.text(title.toUpperCase(), x, sidebarY);
    sidebarY += 12;
  };

  const drawMainSectionTitle = (title, x) => {
    checkMainPageOverflow(40);
    pdf.setFont(config.fontFamily, 'bold');
    pdf.setFontSize(10);

    if (config.sectionStyle === 'colorbar') {
      pdf.setFillColor(...config.accent);
      pdf.rect(x, mainY - 8, 2, 11, 'F');
      pdf.setTextColor(...config.accent);
      pdf.text(title.toUpperCase(), x + 6, mainY);
    } else if (config.sectionStyle === 'box') {
      const boxW = Math.min(mainWidth - padding * 2, pdf.getTextWidth(title.toUpperCase()) + 14);
      pdf.setFillColor(243, 244, 246);
      pdf.rect(x, mainY - 9, boxW, 13, 'F');
      pdf.setTextColor(...config.textDark);
      pdf.text(title.toUpperCase(), x + 6, mainY);
    } else {
      pdf.setTextColor(...config.textDark);
      pdf.text(title.toUpperCase(), x, mainY);
      if (config.sectionStyle !== 'none') {
        mainY += 3;
        pdf.setDrawColor(...config.border);
        pdf.setLineWidth(0.5);
        pdf.line(x, mainY, pageWidth - padding, mainY);
      }
    }
    mainY += 14;
  };

  // ===== SIDEBAR CONTENT =====
  const sidebarContentWidth = sidebarWidth - padding * 2;
  pdf.setFont(config.fontFamily, 'bold');
  pdf.setFontSize(16);
  pdf.setTextColor(...config.accent);
  const nameLines = wrapText(personalInfo.fullName || 'Your Name', sidebarContentWidth, 16);
  nameLines.forEach((line) => {
    checkSidebarPageOverflow(18);
    pdf.text(line, padding, sidebarY);
    sidebarY += 18;
  });
  sidebarY += 8;

  pdf.setFont(config.fontFamily, 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(...config.textMuted);

  [personalInfo.email, personalInfo.phone, personalInfo.location].filter(Boolean).forEach((val) => {
    wrapText(val, sidebarContentWidth, 8).forEach((line) => {
      checkSidebarPageOverflow(10);
      pdf.text(line, padding, sidebarY);
      if (val === personalInfo.email) addMailtoLink(pdf, val, padding, sidebarY, 8, line);
      sidebarY += 10;
    });
  });

  if (personalInfo.website) {
    checkSidebarPageOverflow(10);
    pdf.setTextColor(...config.accent);
    pdf.textWithLink('Website', padding, sidebarY, { url: formatUrl(personalInfo.website, 'website') });
    sidebarY += 10;
  }
  if (personalInfo.linkedin) {
    checkSidebarPageOverflow(10);
    pdf.setTextColor(...config.accent);
    pdf.textWithLink('LinkedIn', padding, sidebarY, { url: formatUrl(personalInfo.linkedin, 'linkedin') });
    sidebarY += 10;
  }
  if (personalInfo.github) {
    checkSidebarPageOverflow(10);
    pdf.setTextColor(...config.accent);
    pdf.textWithLink('GitHub', padding, sidebarY, { url: formatUrl(personalInfo.github, 'github') });
    sidebarY += 10;
  }
  sidebarY += 12;

  if (skills.length > 0) {
    drawSidebarSectionTitle('Skills', padding);
    pdf.setFont(config.fontFamily, 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(...config.text);
    skills.forEach((skill) => {
      wrapText(skill.name || '', sidebarContentWidth, 8).forEach((line) => {
        checkSidebarPageOverflow(10);
        pdf.text(line, padding, sidebarY);
        sidebarY += 10;
      });
    });
    sidebarY += 10;
  }

  if (languages.length > 0) {
    drawSidebarSectionTitle('Languages', padding);
    pdf.setFont(config.fontFamily, 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(...config.text);
    languages.forEach((lang) => {
      const text = lang.level ? `${lang.name} (${lang.level})` : lang.name;
      wrapText(text || '', sidebarContentWidth, 8).forEach((line) => {
        checkSidebarPageOverflow(10);
        pdf.text(line, padding, sidebarY);
        sidebarY += 10;
      });
    });
    sidebarY += 10;
  }

  if (links.length > 0) {
    drawSidebarSectionTitle('Links', padding);
    pdf.setFont(config.fontFamily, 'normal');
    pdf.setFontSize(8);
    links.forEach((link) => {
      checkSidebarPageOverflow(12);
      pdf.setFont(config.fontFamily, 'bold');
      pdf.setTextColor(...config.textDark);
      pdf.text(`${link.label}:`, padding, sidebarY);
      sidebarY += 9;
      pdf.setFont(config.fontFamily, 'normal');
      pdf.setTextColor(...config.accent);
      const linkUrl = formatUrl(link.url, 'link');
      wrapText(link.url || '', sidebarContentWidth, 7.5).forEach((line) => {
        checkSidebarPageOverflow(10);
        pdf.textWithLink(line, padding, sidebarY, { url: linkUrl });
        sidebarY += 9;
      });
      sidebarY += 2;
    });
  }

  // ===== MAIN CONTENT (return to page 1) =====
  pdf.setPage(1);
  mainPage = 1;
  const mainX = sidebarWidth + padding;
  const mainContentWidth = mainWidth - padding * 2;

  if (personalInfo.summary) {
    drawMainSectionTitle('Professional Summary', mainX);
    pdf.setFont(config.fontFamily, 'normal');
    pdf.setFontSize(9);
    pdf.setTextColor(...config.text);
    wrapText(normalizeText(personalInfo.summary), mainContentWidth, 9).forEach((line) => {
      checkMainPageOverflow(11);
      pdf.text(line, mainX, mainY);
      mainY += 11;
    });
    mainY += 10;
  }

  if (experience.length > 0) {
    drawMainSectionTitle('Professional Experience', mainX);
    experience.forEach((exp, idx) => {
      checkMainPageOverflow(25);
      pdf.setFont(config.fontFamily, 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(...config.textDark);
      pdf.text(exp.position || '', mainX, mainY);

      const dateText = formatDateRange(exp.startDate, exp.endDate, exp.current);
      pdf.setFont(config.fontFamily, 'normal');
      pdf.setTextColor(...config.textLight);
      const dateWidth = pdf.getTextWidth(dateText);
      pdf.text(dateText, sidebarWidth + mainWidth - padding - dateWidth, mainY);
      mainY += 11;

      checkMainPageOverflow(11);
      pdf.setFont(config.fontFamily, 'italic');
      pdf.setFontSize(9);
      pdf.setTextColor(...config.textMuted);
      pdf.text(`${exp.company || ''}${exp.location ? ', ' + exp.location : ''}`, mainX, mainY);
      mainY += 11;

      if (exp.bullets && exp.bullets.length > 0) {
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(9);
        pdf.setTextColor(...config.text);
        exp.bullets.forEach((bullet) => {
          if (bullet && bullet.trim()) {
            const bulletLines = wrapText(normalizeText(bullet), mainContentWidth - 12, 9);
            bulletLines.forEach((line, lineIdx) => {
              checkMainPageOverflow(11);
              if (lineIdx === 0) {
                pdf.text(bulletChar, mainX + 4, mainY);
              }
              pdf.text(line, mainX + 12, mainY);
              mainY += 11;
            });
          }
        });
      }
      if (idx < experience.length - 1) mainY += 6;
    });
    mainY += 10;
  }

  if (education.length > 0) {
    drawMainSectionTitle('Education', mainX);
    education.forEach((edu, idx) => {
      checkMainPageOverflow(25);
      pdf.setFont(config.fontFamily, 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(...config.textDark);
      pdf.text(edu.degree || '', mainX, mainY);

      const dateText = formatDateRange(edu.startDate, edu.endDate, false);
      pdf.setFont(config.fontFamily, 'normal');
      pdf.setTextColor(...config.textLight);
      const dateWidth = pdf.getTextWidth(dateText);
      pdf.text(dateText, sidebarWidth + mainWidth - padding - dateWidth, mainY);
      mainY += 11;

      checkMainPageOverflow(13);
      pdf.setFont(config.fontFamily, 'normal');
      pdf.setFontSize(9);
      pdf.setTextColor(...config.textMuted);
      let schoolText = edu.school || '';
      if (edu.location) schoolText += ', ' + edu.location;
      if (edu.gpa) schoolText += ' | GPA: ' + edu.gpa;
      pdf.text(schoolText, mainX, mainY);
      mainY += 13;
      if (idx < education.length - 1) mainY += 2;
    });
    mainY += 10;
  }

  if (projects.length > 0) {
    drawMainSectionTitle('Projects', mainX);
    projects.forEach((project, idx) => {
      checkMainPageOverflow(22);
      pdf.setFont(config.fontFamily, 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(...config.textDark);
      pdf.text(project.name || '', mainX, mainY);

      if (project.url) {
        const nameW = pdf.getTextWidth((project.name || '') + '  ');
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(...config.accent);
        pdf.textWithLink(project.url, mainX + nameW, mainY, { url: formatUrl(project.url, 'link') });
      }
      mainY += 11;

      if (project.description) {
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(9);
        pdf.setTextColor(...config.text);
        wrapText(normalizeText(project.description), mainContentWidth, 9).forEach((line) => {
          checkMainPageOverflow(11);
          pdf.text(line, mainX, mainY);
          mainY += 11;
        });
      }

      if (project.technologies && project.technologies.length > 0) {
        pdf.setFont(config.fontFamily, 'italic');
        pdf.setFontSize(8);
        pdf.setTextColor(...config.textMuted);
        wrapText('Technologies: ' + project.technologies.join(', '), mainContentWidth, 8).forEach((line) => {
          checkMainPageOverflow(10);
          pdf.text(line, mainX, mainY);
          mainY += 10;
        });
      }

      if (idx < projects.length - 1) mainY += 6;
    });
    mainY += 10;
  }

  if (certifications.length > 0) {
    drawMainSectionTitle('Certifications', mainX);
    certifications.forEach((cert, idx) => {
      checkMainPageOverflow(22);
      pdf.setFont(config.fontFamily, 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(...config.textDark);
      pdf.text(cert.name || '', mainX, mainY);

      if (cert.date) {
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setTextColor(...config.textLight);
        const certDate = formatMonthYear(cert.date);
        const dateWidth = pdf.getTextWidth(certDate);
        pdf.text(certDate, sidebarWidth + mainWidth - padding - dateWidth, mainY);
      }
      mainY += 11;

      if (cert.issuer) {
        checkMainPageOverflow(11);
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(8.5);
        pdf.setTextColor(...config.textMuted);
        pdf.text(cert.issuer, mainX, mainY);
        mainY += 11;
      }

      if (cert.url) {
        checkMainPageOverflow(11);
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(...config.accent);
        pdf.textWithLink('View Certificate', mainX, mainY, { url: formatUrl(cert.url, 'link') });
        mainY += 11;
      }

      if (idx < certifications.length - 1) mainY += 4;
    });
    mainY += 10;
  }

  if (customSections.length > 0) {
    customSections.forEach((section) => {
      drawMainSectionTitle(section.title || 'Additional', mainX);

      if (section.content) {
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(9);
        pdf.setTextColor(...config.text);
        wrapText(normalizeText(section.content), mainContentWidth, 9).forEach((line) => {
          checkMainPageOverflow(11);
          pdf.text(line, mainX, mainY);
          mainY += 11;
        });
      }

      if (section.items && section.items.length > 0) {
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(9);
        pdf.setTextColor(...config.text);
        section.items.forEach((item) => {
          const itemText = typeof item === 'string' ? item : item?.text || item?.name || '';
          if (itemText && itemText.trim()) {
            wrapText(normalizeText(itemText), mainContentWidth - 12, 9).forEach((line, lineIdx) => {
              checkMainPageOverflow(11);
              if (lineIdx === 0) {
                pdf.text(bulletChar, mainX + 4, mainY);
              }
              pdf.text(line, mainX + 12, mainY);
              mainY += 11;
            });
          }
        });
      }
      mainY += 8;
    });
  }
};

// ============ TWO-COLUMN LAYOUT RENDERER ============
const renderTwoColumnLayout = (pdf, resumeData, config, pageWidth, pageHeight) => {
  const {
    personalInfo = {},
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    languages = [],
    links = [],
    customSections = [],
  } = resumeData;

  const leftWidth = pageWidth * config.sidebarWidth;
  const rightWidth = pageWidth - leftWidth;
  const marginTop = 40;
  const marginBottom = 50;
  const padding = 25;
  const bulletChar = getBulletChar(config.bulletStyle);

  const drawDivider = () => {
    pdf.setDrawColor(...config.border);
    pdf.setLineWidth(0.5);
    pdf.line(leftWidth, marginTop, leftWidth, pageHeight - marginBottom);
  };

  drawDivider();

  let leftPage = 1;
  let rightPage = 1;
  let maxPage = 1;
  let leftY = marginTop;
  let rightY = marginTop;

  const wrapText = (text, maxWidth, fontSize) => {
    pdf.setFontSize(fontSize);
    return pdf.splitTextToSize(text, maxWidth);
  };

  const checkLeftPageOverflow = (neededHeight = 14) => {
    if (leftY + neededHeight > pageHeight - marginBottom) {
      leftPage += 1;
      if (leftPage > maxPage) {
        pdf.addPage();
        maxPage = leftPage;
        drawDivider();
      } else {
        pdf.setPage(leftPage);
      }
      leftY = marginTop;
      return true;
    }
    return false;
  };

  const checkRightPageOverflow = (neededHeight = 15) => {
    if (rightY + neededHeight > pageHeight - marginBottom) {
      rightPage += 1;
      if (rightPage > maxPage) {
        pdf.addPage();
        maxPage = rightPage;
        drawDivider();
      } else {
        pdf.setPage(rightPage);
      }
      rightY = marginTop;
      return true;
    }
    return false;
  };

  const drawLeftSectionTitle = (title) => {
    checkLeftPageOverflow(22);
    pdf.setFont(config.fontFamily, 'bold');
    pdf.setFontSize(9);
    if (config.sectionStyle === 'colorbar') {
      pdf.setFillColor(...config.accent);
      pdf.rect(padding, leftY - 8, 2, 10, 'F');
      pdf.setTextColor(...config.accent);
      pdf.text(title.toUpperCase(), padding + 6, leftY);
    } else if (config.sectionStyle === 'box') {
      const boxW = Math.min(leftWidth - padding * 2, pdf.getTextWidth(title.toUpperCase()) + 12);
      pdf.setFillColor(243, 244, 246);
      pdf.rect(padding, leftY - 8, boxW, 12, 'F');
      pdf.setTextColor(...config.textDark);
      pdf.text(title.toUpperCase(), padding + 5, leftY);
    } else {
      pdf.setTextColor(...config.textDark);
      pdf.text(title.toUpperCase(), padding, leftY);
    }
    leftY += 12;
  };

  const drawRightSectionTitle = (title) => {
    checkRightPageOverflow(40);
    pdf.setFont(config.fontFamily, 'bold');
    pdf.setFontSize(10);
    if (config.sectionStyle === 'colorbar') {
      pdf.setFillColor(...config.accent);
      pdf.rect(leftWidth + padding, rightY - 8, 2, 12, 'F');
      pdf.setTextColor(...config.accent);
      pdf.text(title.toUpperCase(), leftWidth + padding + 6, rightY);
    } else if (config.sectionStyle === 'box') {
      const boxW = Math.min(rightWidth - padding * 2, pdf.getTextWidth(title.toUpperCase()) + 14);
      pdf.setFillColor(243, 244, 246);
      pdf.rect(leftWidth + padding, rightY - 9, boxW, 13, 'F');
      pdf.setTextColor(...config.textDark);
      pdf.text(title.toUpperCase(), leftWidth + padding + 6, rightY);
    } else {
      pdf.setTextColor(...config.textDark);
      pdf.text(title.toUpperCase(), leftWidth + padding, rightY);
    }
    rightY += 14;
  };

  // ===== LEFT COLUMN =====
  const leftContentWidth = leftWidth - padding * 2;

  pdf.setFont(config.fontFamily, 'bold');
  pdf.setFontSize(14);
  pdf.setTextColor(...config.textDark);
  wrapText(personalInfo.fullName || 'Your Name', leftContentWidth, 14).forEach((line) => {
    checkLeftPageOverflow(16);
    pdf.text(line, padding, leftY);
    leftY += 16;
  });
  leftY += 6;

  pdf.setFont(config.fontFamily, 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(...config.textMuted);

  [personalInfo.email, personalInfo.phone, personalInfo.location].filter(Boolean).forEach((val) => {
    wrapText(val, leftContentWidth, 8).forEach((line) => {
      checkLeftPageOverflow(10);
      pdf.text(line, padding, leftY);
      if (val === personalInfo.email) addMailtoLink(pdf, val, padding, leftY, 8, line);
      leftY += 10;
    });
  });

  if (personalInfo.website) {
    checkLeftPageOverflow(10);
    pdf.setTextColor(...config.accent);
    pdf.textWithLink('Website', padding, leftY, { url: formatUrl(personalInfo.website, 'website') });
    leftY += 10;
  }
  if (personalInfo.linkedin) {
    checkLeftPageOverflow(10);
    pdf.setTextColor(...config.accent);
    pdf.textWithLink('LinkedIn', padding, leftY, { url: formatUrl(personalInfo.linkedin, 'linkedin') });
    leftY += 10;
  }
  if (personalInfo.github) {
    checkLeftPageOverflow(10);
    pdf.setTextColor(...config.accent);
    pdf.textWithLink('GitHub', padding, leftY, { url: formatUrl(personalInfo.github, 'github') });
    leftY += 10;
  }
  leftY += 10;

  if (skills.length > 0) {
    drawLeftSectionTitle('Skills');
    pdf.setFont(config.fontFamily, 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(...config.text);
    skills.forEach((skill) => {
      wrapText(skill.name || '', leftContentWidth, 8).forEach((line) => {
        checkLeftPageOverflow(10);
        pdf.text(line, padding, leftY);
        leftY += 10;
      });
    });
    leftY += 8;
  }

  if (languages.length > 0) {
    drawLeftSectionTitle('Languages');
    pdf.setFont(config.fontFamily, 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(...config.text);
    languages.forEach((lang) => {
      const text = lang.level ? `${lang.name} (${lang.level})` : lang.name;
      wrapText(text || '', leftContentWidth, 8).forEach((line) => {
        checkLeftPageOverflow(10);
        pdf.text(line, padding, leftY);
        leftY += 10;
      });
    });
    leftY += 8;
  }

  if (links.length > 0) {
    drawLeftSectionTitle('Links');
    pdf.setFont(config.fontFamily, 'normal');
    pdf.setFontSize(8);
    links.forEach((link) => {
      checkLeftPageOverflow(12);
      pdf.setFont(config.fontFamily, 'bold');
      pdf.setTextColor(...config.textDark);
      pdf.text(`${link.label}:`, padding, leftY);
      leftY += 9;
      pdf.setFont(config.fontFamily, 'normal');
      pdf.setTextColor(...config.accent);
      const linkUrl = formatUrl(link.url, 'link');
      wrapText(link.url || '', leftContentWidth, 7.5).forEach((line) => {
        checkLeftPageOverflow(10);
        pdf.textWithLink(line, padding, leftY, { url: linkUrl });
        leftY += 9;
      });
      leftY += 2;
    });
    leftY += 6;
  }

  if (personalInfo.summary) {
    drawLeftSectionTitle('Summary');
    pdf.setFont(config.fontFamily, 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(...config.text);
    wrapText(normalizeText(personalInfo.summary), leftContentWidth, 8).forEach((line) => {
      checkLeftPageOverflow(10);
      pdf.text(line, padding, leftY);
      leftY += 10;
    });
  }

  // ===== RIGHT COLUMN (return to page 1) =====
  pdf.setPage(1);
  rightPage = 1;
  const rightX = leftWidth + padding;
  const rightContentWidth = rightWidth - padding * 2;

  if (experience.length > 0) {
    drawRightSectionTitle('Experience');
    experience.forEach((exp, idx) => {
      checkRightPageOverflow(35);

      pdf.setFont(config.fontFamily, 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(...config.textDark);
      pdf.text(exp.position || '', rightX, rightY);
      rightY += 11;

      checkRightPageOverflow(10);
      pdf.setFont(config.fontFamily, 'italic');
      pdf.setFontSize(8);
      pdf.setTextColor(...config.textMuted);
      pdf.text(`${exp.company || ''} ${exp.location ? '\u2022 ' + exp.location : ''}`, rightX, rightY);
      rightY += 10;

      checkRightPageOverflow(11);
      pdf.setFont(config.fontFamily, 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(...config.textLight);
      pdf.text(formatDateRange(exp.startDate, exp.endDate, exp.current), rightX, rightY);
      rightY += 11;

      if (exp.bullets && exp.bullets.length > 0) {
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(...config.text);
        exp.bullets.forEach((bullet) => {
          if (bullet && bullet.trim()) {
            const bulletLines = wrapText(normalizeText(bullet), rightContentWidth - 10, 8);
            bulletLines.forEach((line, lineIdx) => {
              checkRightPageOverflow(10);
              if (lineIdx === 0) pdf.text(bulletChar, rightX + 3, rightY);
              pdf.text(line, rightX + 10, rightY);
              rightY += 10;
            });
          }
        });
      }
      if (idx < experience.length - 1) rightY += 6;
    });
    rightY += 10;
  }

  if (education.length > 0) {
    drawRightSectionTitle('Education');
    education.forEach((edu, idx) => {
      checkRightPageOverflow(25);

      pdf.setFont(config.fontFamily, 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(...config.textDark);
      pdf.text(edu.degree || '', rightX, rightY);
      rightY += 11;

      checkRightPageOverflow(10);
      pdf.setFont(config.fontFamily, 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(...config.textMuted);
      let schoolText = `${edu.school || ''}${edu.location ? ' \u2022 ' + edu.location : ''}`;
      if (edu.gpa) schoolText += ` | GPA: ${edu.gpa}`;
      pdf.text(schoolText, rightX, rightY);
      rightY += 10;

      checkRightPageOverflow(10);
      pdf.setFont(config.fontFamily, 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(...config.textLight);
      pdf.text(formatDateRange(edu.startDate, edu.endDate, false), rightX, rightY);
      rightY += 12;
      if (idx < education.length - 1) rightY += 2;
    });
    rightY += 10;
  }

  if (projects.length > 0) {
    drawRightSectionTitle('Projects');
    projects.forEach((project, idx) => {
      checkRightPageOverflow(22);

      pdf.setFont(config.fontFamily, 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(...config.textDark);
      pdf.text(project.name || '', rightX, rightY);
      if (project.url) {
        const nameW = pdf.getTextWidth((project.name || '') + '  ');
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(...config.accent);
        pdf.textWithLink(project.url, rightX + nameW, rightY, { url: formatUrl(project.url, 'link') });
      }
      rightY += 11;

      if (project.description) {
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(...config.text);
        wrapText(normalizeText(project.description), rightContentWidth, 8).forEach((line) => {
          checkRightPageOverflow(10);
          pdf.text(line, rightX, rightY);
          rightY += 10;
        });
      }

      if (project.technologies && project.technologies.length > 0) {
        pdf.setFont(config.fontFamily, 'italic');
        pdf.setFontSize(7.5);
        pdf.setTextColor(...config.textMuted);
        wrapText('Technologies: ' + project.technologies.join(', '), rightContentWidth, 7.5).forEach((line) => {
          checkRightPageOverflow(9);
          pdf.text(line, rightX, rightY);
          rightY += 9;
        });
      }

      if (idx < projects.length - 1) rightY += 6;
    });
    rightY += 10;
  }

  if (certifications.length > 0) {
    drawRightSectionTitle('Certifications');
    certifications.forEach((cert, idx) => {
      checkRightPageOverflow(22);
      pdf.setFont(config.fontFamily, 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(...config.textDark);
      pdf.text(cert.name || '', rightX, rightY);
      rightY += 11;

      if (cert.issuer || cert.date) {
        checkRightPageOverflow(10);
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(...config.textMuted);
        pdf.text([cert.issuer, formatMonthYear(cert.date)].filter(Boolean).join(' \u2022 '), rightX, rightY);
        rightY += 10;
      }

      if (cert.url) {
        checkRightPageOverflow(10);
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(...config.accent);
        pdf.textWithLink('View Certificate', rightX, rightY, { url: formatUrl(cert.url, 'link') });
        rightY += 10;
      }

      if (idx < certifications.length - 1) rightY += 4;
    });
    rightY += 10;
  }

  if (customSections.length > 0) {
    customSections.forEach((section) => {
      drawRightSectionTitle(section.title || 'Additional');

      if (section.content) {
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(...config.text);
        wrapText(normalizeText(section.content), rightContentWidth, 8).forEach((line) => {
          checkRightPageOverflow(10);
          pdf.text(line, rightX, rightY);
          rightY += 10;
        });
      }

      if (section.items && section.items.length > 0) {
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(...config.text);
        section.items.forEach((item) => {
          const itemText = typeof item === 'string' ? item : item?.text || item?.name || '';
          if (itemText && itemText.trim()) {
            wrapText(normalizeText(itemText), rightContentWidth - 10, 8).forEach((line, lineIdx) => {
              checkRightPageOverflow(10);
              if (lineIdx === 0) pdf.text(bulletChar, rightX + 3, rightY);
              pdf.text(line, rightX + 10, rightY);
              rightY += 10;
            });
          }
        });
      }
      rightY += 8;
    });
  }
};

// ============ SINGLE-COLUMN LAYOUT RENDERER ============
const renderSingleColumnLayout = (pdf, resumeData, config, pageWidth, pageHeight) => {
  const {
    personalInfo = {},
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    languages = [],
    links = [],
    customSections = [],
    template = 'classic',
  } = resumeData;

  const marginLeft = 50;
  const marginRight = 50;
  const marginTop = 50;
  const marginBottom = 60;
  const contentWidth = pageWidth - marginLeft - marginRight;

  let y = marginTop;

  const checkNewPage = (neededHeight = 20) => {
    if (y + neededHeight > pageHeight - marginBottom) {
      pdf.addPage();
      y = marginTop;
      return true;
    }
    return false;
  };

  const wrapText = (text, maxWidth, fontSize) => {
    pdf.setFontSize(fontSize);
    return pdf.splitTextToSize(text, maxWidth);
  };

  const drawSectionTitle = (title, startX = marginLeft) => {
    checkNewPage(40);

    const titleFontSize = config.sectionTitleSize || 11;
    pdf.setFont(config.fontFamily, 'bold');
    pdf.setFontSize(titleFontSize);

    switch (config.sectionStyle) {
      case 'colorbar':
        pdf.setFillColor(...config.accent);
        pdf.rect(startX, y - 10, 3, 14, 'F');
        pdf.setTextColor(...config.accent);
        pdf.text(title.toUpperCase(), startX + 8, y);
        break;
      case 'box': {
        const textW = pdf.getTextWidth(title.toUpperCase()) + 16;
        pdf.setFillColor(243, 244, 246);
        pdf.rect(startX, y - 10, textW, 16, 'F');
        pdf.setTextColor(...config.textDark);
        pdf.text(title.toUpperCase(), startX + 8, y);
        break;
      }
      case 'none':
        pdf.setTextColor(...config.textDark);
        pdf.text(title.toUpperCase(), startX, y);
        break;
      default:
        pdf.setTextColor(...config.textDark);
        pdf.text(title.toUpperCase(), startX, y);
        y += 4;
        pdf.setDrawColor(...config.border);
        pdf.setLineWidth(config.borderWidth || 0.5);
        pdf.line(startX, y, pageWidth - marginRight, y);
        break;
    }

    y += 14;
  };

  const bulletChar = getBulletChar(config.bulletStyle);

  // ============ HEADER ============
  pdf.setFont(config.fontFamily, 'bold');
  pdf.setFontSize(config.headerAlign === 'left' ? 24 : 20);
  pdf.setTextColor(...config.textDark);
  const nameX = config.headerAlign === 'left' ? marginLeft : pageWidth / 2;
  const nameAlign = config.headerAlign === 'left' ? 'left' : 'center';
  pdf.text(personalInfo.fullName || 'Your Name', nameX, y, { align: nameAlign });
  y += config.headerAlign === 'left' ? 28 : 24;

  pdf.setFont(config.fontFamily, 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(...config.textMuted);

  const contactParts = [];
  if (personalInfo.email) contactParts.push(personalInfo.email);
  if (personalInfo.phone) contactParts.push(personalInfo.phone);
  if (personalInfo.location) contactParts.push(personalInfo.location);

  if (contactParts.length > 0) {
    const contactLine = contactParts.join('  |  ');
    pdf.text(contactLine, nameX, y, { align: nameAlign });
    // email is always first on the line when present
    const lineStartX = nameAlign === 'center' ? nameX - pdf.getTextWidth(contactLine) / 2 : nameX;
    addMailtoLink(pdf, personalInfo.email, lineStartX, y, 10);
    y += 14;
  }

  const linkParts = [];
  if (personalInfo.website) {
    const websiteUrl = formatUrl(personalInfo.website, 'website');
    linkParts.push({ text: websiteUrl, url: websiteUrl });
  }
  if (personalInfo.linkedin) {
    const linkedinUrl = formatUrl(personalInfo.linkedin, 'linkedin');
    linkParts.push({ text: linkedinUrl, url: linkedinUrl });
  }
  if (personalInfo.github) {
    const githubUrl = formatUrl(personalInfo.github, 'github');
    linkParts.push({ text: githubUrl, url: githubUrl });
  }

  if (linkParts.length > 0) {
    pdf.setTextColor(...config.accent);
    const linksText = linkParts.map((l) => l.text).join('  |  ');

    let currentX = config.headerAlign === 'left'
      ? marginLeft
      : (pageWidth - pdf.getTextWidth(linksText)) / 2;

    linkParts.forEach((link, index) => {
      const linkWidth = pdf.getTextWidth(link.text);
      pdf.textWithLink(link.text, currentX, y, { url: link.url });
      currentX += linkWidth;
      if (index < linkParts.length - 1) {
        pdf.setTextColor(...config.textMuted);
        pdf.text('  |  ', currentX, y);
        currentX += pdf.getTextWidth('  |  ');
        pdf.setTextColor(...config.accent);
      }
    });
    y += 16;
  }

  pdf.setDrawColor(...config.borderDark);
  pdf.setLineWidth(template === 'modern' ? 1 : 0.5);
  pdf.line(marginLeft, y, pageWidth - marginRight, y);
  y += 16;

  // ============ PROFESSIONAL SUMMARY ============
  if (personalInfo.summary) {
    drawSectionTitle('Professional Summary');
    pdf.setFont(config.fontFamily, 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(...config.text);
    const summaryLines = wrapText(normalizeText(personalInfo.summary), contentWidth, 10);
    summaryLines.forEach((line) => {
      checkNewPage();
      pdf.text(line, marginLeft, y);
      y += 12;
    });
    y += 8;
  }

  // ============ EXPERIENCE ============
  if (experience.length > 0) {
    drawSectionTitle('Professional Experience');

    experience.forEach((exp, expIndex) => {
      checkNewPage(50);

      pdf.setFont(config.fontFamily, 'bold');
      pdf.setFontSize(10);
      pdf.setTextColor(...config.textDark);
      pdf.text(exp.position || '', marginLeft, y);

      const dateText = formatDateRange(exp.startDate, exp.endDate, exp.current);
      pdf.setFont(config.fontFamily, 'normal');
      pdf.setTextColor(...config.textLight);
      pdf.text(dateText, pageWidth - marginRight, y, { align: 'right' });
      y += 12;

      pdf.setFont(config.fontFamily, 'italic');
      pdf.setFontSize(10);
      pdf.setTextColor(...config.textMuted);
      const companyLocation = [exp.company, exp.location].filter(Boolean).join(', ');
      pdf.text(companyLocation, marginLeft, y);
      y += 14;

      if (exp.bullets && exp.bullets.length > 0) {
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(10);
        pdf.setTextColor(...config.text);
        exp.bullets.forEach((bullet) => {
          if (bullet && bullet.trim()) {
            const normalizedBullet = normalizeText(bullet);
            const bulletLines = wrapText(normalizedBullet, contentWidth - 15, 10);
            bulletLines.forEach((line, lineIndex) => {
              checkNewPage();
              if (lineIndex === 0) {
                pdf.text(bulletChar, marginLeft + 5, y);
              }
              pdf.text(line, marginLeft + 15, y);
              y += 12;
            });
          }
        });
      }

      if (expIndex < experience.length - 1) y += 6;
    });
    y += 8;
  }

  // ============ EDUCATION ============
  if (education.length > 0) {
    drawSectionTitle('Education');

    education.forEach((edu, eduIndex) => {
      checkNewPage(30);

      pdf.setFont(config.fontFamily, 'bold');
      pdf.setFontSize(10);
      pdf.setTextColor(...config.textDark);
      pdf.text(edu.degree || '', marginLeft, y);

      const eduDateText = formatDateRange(edu.startDate, edu.endDate, false);
      pdf.setFont(config.fontFamily, 'normal');
      pdf.setTextColor(...config.textLight);
      pdf.text(eduDateText, pageWidth - marginRight, y, { align: 'right' });
      y += 12;

      pdf.setFont(config.fontFamily, 'normal');
      pdf.setFontSize(10);
      pdf.setTextColor(...config.textMuted);
      let schoolInfo = [edu.school, edu.location].filter(Boolean).join(', ');
      if (edu.gpa) schoolInfo += ` | GPA: ${edu.gpa}`;
      pdf.text(schoolInfo, marginLeft, y);
      y += 14;

      if (eduIndex < education.length - 1) y += 4;
    });
    y += 8;
  }

  // ============ SKILLS ============
  if (skills.length > 0) {
    drawSectionTitle('Skills');
    pdf.setFont(config.fontFamily, 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(...config.text);

    const skillsText = skills.map((s) => s.name).filter(Boolean).join(`  ${bulletChar}  `);
    const skillsLines = wrapText(skillsText, contentWidth, 10);
    skillsLines.forEach((line) => {
      checkNewPage();
      pdf.text(line, marginLeft, y);
      y += 12;
    });
    y += 8;
  }

  // ============ PROJECTS ============
  if (projects.length > 0) {
    drawSectionTitle('Projects');

    projects.forEach((project, projIndex) => {
      checkNewPage(40);

      pdf.setFont(config.fontFamily, 'bold');
      pdf.setFontSize(10);
      pdf.setTextColor(...config.textDark);
      pdf.text(project.name || '', marginLeft, y);

      if (project.url) {
        const nameWidth = pdf.getTextWidth((project.name || '') + '  ');
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setTextColor(...config.accent);
        const projectUrl = formatUrl(project.url, 'link');
        pdf.textWithLink(project.url, marginLeft + nameWidth, y, { url: projectUrl });
      }
      y += 12;

      if (project.description) {
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(10);
        pdf.setTextColor(...config.text);
        const descLines = wrapText(normalizeText(project.description), contentWidth, 10);
        descLines.forEach((line) => {
          checkNewPage();
          pdf.text(line, marginLeft, y);
          y += 12;
        });
      }

      if (project.technologies && project.technologies.length > 0) {
        pdf.setFont(config.fontFamily, 'italic');
        pdf.setFontSize(9);
        pdf.setTextColor(...config.textMuted);
        const techText = 'Technologies: ' + project.technologies.join(', ');
        const techLines = wrapText(techText, contentWidth, 9);
        techLines.forEach((line) => {
          checkNewPage();
          pdf.text(line, marginLeft, y);
          y += 11;
        });
      }

      if (projIndex < projects.length - 1) y += 6;
    });
    y += 8;
  }

  // ============ CERTIFICATIONS ============
  if (certifications.length > 0) {
    drawSectionTitle('Certifications');

    certifications.forEach((cert, certIndex) => {
      checkNewPage(25);

      pdf.setFont(config.fontFamily, 'bold');
      pdf.setFontSize(10);
      pdf.setTextColor(...config.textDark);
      pdf.text(cert.name || '', marginLeft, y);

      if (cert.date) {
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setTextColor(...config.textLight);
        pdf.text(formatMonthYear(cert.date), pageWidth - marginRight, y, { align: 'right' });
      }
      y += 12;

      if (cert.issuer) {
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(9);
        pdf.setTextColor(...config.textMuted);
        pdf.text(cert.issuer, marginLeft, y);
        y += 11;
      }

      if (cert.url) {
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(9);
        pdf.setTextColor(...config.accent);
        const certUrl = formatUrl(cert.url, 'link');
        pdf.textWithLink('View Certificate', marginLeft, y, { url: certUrl });
        y += 11;
      }

      if (certIndex < certifications.length - 1) y += 4;
    });
    y += 8;
  }

  // ============ LANGUAGES ============
  if (languages.length > 0) {
    drawSectionTitle('Languages');
    pdf.setFont(config.fontFamily, 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(...config.text);

    const langText = languages
      .map((l) => (l.level ? `${l.name} (${l.level})` : l.name))
      .filter(Boolean)
      .join(`  ${bulletChar}  `);
    const langLines = wrapText(langText, contentWidth, 10);
    langLines.forEach((line) => {
      checkNewPage();
      pdf.text(line, marginLeft, y);
      y += 12;
    });
    y += 8;
  }

  // ============ LINKS ============
  if (links.length > 0) {
    drawSectionTitle('Links');

    links.forEach((link) => {
      checkNewPage(15);

      pdf.setFont(config.fontFamily, 'bold');
      pdf.setFontSize(10);
      pdf.setTextColor(...config.textDark);
      const labelText = link.label + ': ';
      pdf.text(labelText, marginLeft, y);

      const labelWidth = pdf.getTextWidth(labelText);
      pdf.setFont(config.fontFamily, 'normal');
      pdf.setTextColor(...config.accent);
      const linkUrl = formatUrl(link.url, 'link');
      pdf.textWithLink(link.url, marginLeft + labelWidth, y, { url: linkUrl });
      y += 14;
    });
    y += 8;
  }

  // ============ CUSTOM SECTIONS ============
  if (customSections.length > 0) {
    customSections.forEach((section) => {
      drawSectionTitle(section.title || 'Additional');

      if (section.content) {
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(10);
        pdf.setTextColor(...config.text);
        const contentLines = wrapText(normalizeText(section.content), contentWidth, 10);
        contentLines.forEach((line) => {
          checkNewPage();
          pdf.text(line, marginLeft, y);
          y += 12;
        });
      }

      if (section.items && section.items.length > 0) {
        pdf.setFont(config.fontFamily, 'normal');
        pdf.setFontSize(10);
        pdf.setTextColor(...config.text);
        section.items.forEach((item) => {
          const itemText = typeof item === 'string' ? item : item?.text || item?.name || '';
          if (itemText) {
            const itemLines = wrapText(normalizeText(itemText), contentWidth - 15, 10);
            itemLines.forEach((line, lineIndex) => {
              checkNewPage();
              if (lineIndex === 0) {
                pdf.text(bulletChar, marginLeft + 5, y);
              }
              pdf.text(line, marginLeft + 15, y);
              y += 12;
            });
          }
        });
      }
      y += 8;
    });
  }
};

export const exportToJSON = (data, filename = 'resume.json') => {
  try {
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

    const safeName = generateFilename((filename || 'resume').replace(/\.json$/i, ''), '', 'json');
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', safeName);
    linkElement.click();

    trackAction(ACTIONS.JSON_EXPORT);

    return true;
  } catch (error) {
    console.error('Error exporting JSON:', error);
    throw new Error('Failed to export JSON');
  }
};

// Cover Letter PDF Export
const COVER_LETTER_TEMPLATE_STYLES = {
  formal: {
    headerAlign: 'center',
    margin: 72,
    lineHeight: 1.5,
    fontFamily: 'times',
  },
  modern: {
    headerAlign: 'left',
    margin: 60,
    lineHeight: 1.4,
    fontFamily: 'helvetica',
  },
  minimal: {
    headerAlign: 'left',
    margin: 50,
    lineHeight: 1.3,
    fontFamily: 'helvetica',
  },
};

export const exportCoverLetterToPDF = async (
  filename = 'cover-letter.pdf',
  coverLetterData,
  personalInfo = {}
) => {
  try {
    if (!coverLetterData) {
      throw new Error('Cover letter data not provided');
    }

    const template = coverLetterData.templateId || 'formal';
    const templateConfig = COVER_LETTER_TEMPLATE_STYLES[template] || COVER_LETTER_TEMPLATE_STYLES.formal;

    const pdf = createPdf();
    setDocumentInfo(pdf, {
      fullName: personalInfo.fullName,
      kind: 'Cover Letter',
      subject: coverLetterData.company ? `Cover Letter - ${coverLetterData.company}` : '',
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = templateConfig.margin;
    const contentWidth = pageWidth - margin * 2;
    const align = templateConfig.headerAlign === 'center' ? 'center' : 'left';
    const headerX = align === 'center' ? pageWidth / 2 : margin;

    let y = margin;

    const checkNewPage = (neededHeight = 20) => {
      if (y + neededHeight > pageHeight - margin) {
        pdf.addPage();
        y = margin;
        return true;
      }
      return false;
    };

    const wrapText = (text, maxWidth, fontSize) => {
      pdf.setFontSize(fontSize);
      return pdf.splitTextToSize(text, maxWidth);
    };

    pdf.setFont(templateConfig.fontFamily, 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(0, 0, 0);

    if (personalInfo.fullName) {
      pdf.setFont(templateConfig.fontFamily, 'bold');
      pdf.setFontSize(13);
      pdf.text(personalInfo.fullName, headerX, y, { align });
      y += 15;
    }

    pdf.setFont(templateConfig.fontFamily, 'normal');
    const contactInfo = [];
    if (personalInfo.email) contactInfo.push(personalInfo.email);
    if (personalInfo.phone) contactInfo.push(personalInfo.phone);
    if (personalInfo.location) contactInfo.push(personalInfo.location);
    if (personalInfo.website) contactInfo.push(formatUrl(personalInfo.website, 'website'));

    if (contactInfo.length > 0) {
      pdf.setFontSize(9);
      pdf.setTextColor(80, 80, 80);
      const contactLine = contactInfo.join(' | ');
      pdf.text(contactLine, headerX, y, { align });
      // email is always first on the line when present
      const lineStartX = align === 'center' ? headerX - pdf.getTextWidth(contactLine) / 2 : headerX;
      addMailtoLink(pdf, personalInfo.email, lineStartX, y, 9);
      y += 12;
    }

    pdf.setTextColor(0, 0, 0);
    y += 16;

    if (coverLetterData.date) {
      pdf.setFontSize(10);
      pdf.text(formatLocalDate(coverLetterData.date), margin, y);
      y += 14;
    }

    y += 12;

    pdf.setFontSize(10);
    if (coverLetterData.recipientName) {
      pdf.text(coverLetterData.recipientName, margin, y);
      y += 12;
    }
    if (coverLetterData.company) {
      pdf.text(coverLetterData.company, margin, y);
      y += 12;
    }

    y += 12;

    pdf.setFontSize(10);
    if (coverLetterData.salutation) {
      pdf.text(coverLetterData.salutation, margin, y);
      y += 14;
    }

    y += 8;

    pdf.setFontSize(10);
    const lineSpacing = templateConfig.lineHeight * 12;

    if (coverLetterData.bodyParagraphs && coverLetterData.bodyParagraphs.length > 0) {
      coverLetterData.bodyParagraphs.forEach((paragraph, idx) => {
        if (paragraph.text && paragraph.text.trim()) {
          checkNewPage(lineSpacing * 3);
          const paragraphLines = wrapText(normalizeText(paragraph.text), contentWidth, 10);

          paragraphLines.forEach((line) => {
            checkNewPage(lineSpacing);
            pdf.text(line, margin, y);
            y += lineSpacing;
          });

          if (idx < coverLetterData.bodyParagraphs.length - 1) {
            y += 8;
          }
        }
      });
    }

    y += 16;

    pdf.setFontSize(10);
    if (coverLetterData.closing) {
      checkNewPage(50);
      pdf.text(coverLetterData.closing, margin, y);
      y += 24;
    }

    pdf.setLineWidth(0.5);
    pdf.line(margin, y, margin + 80, y);
    y += 16;

    if (coverLetterData.signature) {
      pdf.text(coverLetterData.signature, margin, y);
    }

    const outName = generateFilename(
      coverLetterData.company || (filename || 'Cover_Letter').replace(/\.pdf$/i, ''),
      '',
      'pdf'
    );
    pdf.save(outName);

    trackAction(ACTIONS.PDF_EXPORT, { type: 'cover_letter', template });

    return true;
  } catch (error) {
    console.error('Error generating cover letter PDF:', error);
    throw new Error('Failed to generate PDF: ' + error.message);
  }
};
