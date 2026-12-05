import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, convertInchesToTwip, BorderStyle } from 'docx';
import { normalizeText, formatDateRange, formatMonthYear, generateFilename, formatLocalDate } from './templateMetadata.js';
import { TEMPLATE_CONFIGS } from './templateConfig.js';
import { trackAction, ACTIONS } from './analytics';

// Convert hex color to hex string for docx (remove # if present)
const hexToDocxColor = (hex) => {
  if (!hex) return '000000';
  return hex.replace('#', '');
};

const formatUrl = (url, type) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (type === 'linkedin') return `https://linkedin.com/in/${url}`;
  if (type === 'github') return `https://github.com/${url}`;
  return `https://${url}`;
};

const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// ATS-friendly DOCX export using docx library
export const exportToDOCX = async (element, filename = 'resume.docx', resumeData) => {
  try {
    if (!resumeData) {
      throw new Error('Resume data not provided');
    }

    const personalInfo = resumeData.personalInfo || {};
    const experience = resumeData.experience || [];
    const education = resumeData.education || [];
    const skills = resumeData.skills || [];
    const projects = resumeData.projects || [];
    const certifications = resumeData.certifications || [];
    const languages = resumeData.languages || [];
    const links = resumeData.links || [];
    const customSections = resumeData.customSections || [];
    const template = resumeData.template || 'classic';

    const config = TEMPLATE_CONFIGS[template] || TEMPLATE_CONFIGS.classic;
    const accentHex = hexToDocxColor(config.accentColor);
    const textHex = hexToDocxColor(config.text);
    const textDarkHex = hexToDocxColor(config.textDark);
    const textMutedHex = hexToDocxColor(config.textMuted);
    const useAccentTitles = template === 'modern' || config.sectionStyle === 'colorbar';

    const children = [];

    // ============ HEADER ============
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: personalInfo.fullName || 'Your Name',
            color: textDarkHex,
            bold: true,
            size: 32,
          }),
        ],
        alignment: config.headerStyle === 'left' ? AlignmentType.LEFT : AlignmentType.CENTER,
        spacing: { after: 200 },
      })
    );

    const contactParts = [];
    if (personalInfo.email) contactParts.push(personalInfo.email);
    if (personalInfo.phone) contactParts.push(personalInfo.phone);
    if (personalInfo.location) contactParts.push(personalInfo.location);

    if (contactParts.length > 0) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: contactParts.join('  |  '),
              color: textMutedHex,
              size: 20,
            }),
          ],
          alignment: config.headerStyle === 'left' ? AlignmentType.LEFT : AlignmentType.CENTER,
          spacing: { after: 200 },
        })
      );
    }

    const linkParts = [];
    if (personalInfo.website) linkParts.push(formatUrl(personalInfo.website, 'website'));
    if (personalInfo.linkedin) linkParts.push(formatUrl(personalInfo.linkedin, 'linkedin'));
    if (personalInfo.github) linkParts.push(formatUrl(personalInfo.github, 'github'));

    if (linkParts.length > 0) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: linkParts.join('  |  '),
              color: accentHex,
              size: 20,
              italics: true,
            }),
          ],
          alignment: config.headerStyle === 'left' ? AlignmentType.LEFT : AlignmentType.CENTER,
          spacing: { after: 400 },
        })
      );
    }

    children.push(
      new Paragraph({
        children: [new TextRun({ text: '' })],
        border: {
          bottom: {
            color: textDarkHex,
            size: 12,
            style: BorderStyle.SINGLE,
          },
        },
        spacing: { after: 400 },
      })
    );

    const addSectionHeading = (title) => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: title,
              color: useAccentTitles ? accentHex : textDarkHex,
              bold: true,
              size: 22,
            }),
          ],
          heading: HeadingLevel.HEADING_2,
          spacing: { after: 200 },
        })
      );
    };

    // ============ PROFESSIONAL SUMMARY ============
    if (personalInfo.summary) {
      addSectionHeading('PROFESSIONAL SUMMARY');
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: normalizeText(personalInfo.summary),
              color: textHex,
              size: 20,
            }),
          ],
          spacing: { after: 400 },
        })
      );
    }

    // ============ EXPERIENCE ============
    if (experience.length > 0) {
      addSectionHeading('PROFESSIONAL EXPERIENCE');
      experience.forEach((exp) => {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: exp.position || '',
                color: textDarkHex,
                bold: true,
                size: 20,
              }),
              new TextRun({
                text: `\t${formatDateRange(exp.startDate, exp.endDate, exp.current)}`,
                color: textMutedHex,
                size: 20,
              }),
            ],
            spacing: { after: 200 },
          })
        );

        const companyLocation = [exp.company, exp.location].filter(Boolean).join(', ');
        if (companyLocation) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: companyLocation,
                  color: textMutedHex,
                  italics: true,
                  size: 20,
                }),
              ],
              spacing: { after: 200 },
            })
          );
        }

        if (exp.bullets && exp.bullets.length > 0) {
          exp.bullets.forEach((bullet) => {
            if (bullet && bullet.trim()) {
              children.push(
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `\u2022 ${normalizeText(bullet)}`,
                      color: textHex,
                      size: 20,
                    }),
                  ],
                  spacing: { after: 200 },
                })
              );
            }
          });
        }

        children.push(
          new Paragraph({
            children: [new TextRun({ text: '' })],
            spacing: { after: 200 },
          })
        );
      });
    }

    // ============ EDUCATION ============
    if (education.length > 0) {
      addSectionHeading('EDUCATION');
      education.forEach((edu) => {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: edu.degree || '',
                color: textDarkHex,
                bold: true,
                size: 20,
              }),
              new TextRun({
                text: `\t${formatDateRange(edu.startDate, edu.endDate, false)}`,
                color: textMutedHex,
                size: 20,
              }),
            ],
            spacing: { after: 200 },
          })
        );

        let schoolInfo = [edu.school, edu.location].filter(Boolean).join(', ');
        if (edu.gpa) schoolInfo += ` | GPA: ${edu.gpa}`;

        if (schoolInfo) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: schoolInfo,
                  color: textMutedHex,
                  size: 20,
                }),
              ],
              spacing: { after: 200 },
            })
          );
        }

        children.push(
          new Paragraph({
            children: [new TextRun({ text: '' })],
            spacing: { after: 200 },
          })
        );
      });
    }

    // ============ SKILLS ============
    if (skills.length > 0) {
      addSectionHeading('SKILLS');
      const skillsText = skills.map((s) => s.name).filter(Boolean).join('  \u2022  ');
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: skillsText,
              color: textHex,
              size: 20,
            }),
          ],
          spacing: { after: 400 },
        })
      );
    }

    // ============ PROJECTS ============
    if (projects.length > 0) {
      addSectionHeading('PROJECTS');
      projects.forEach((project) => {
        const projectChildren = [
          new TextRun({
            text: project.name || '',
            color: textDarkHex,
            bold: true,
            size: 20,
          }),
        ];

        if (project.url) {
          projectChildren.push(
            new TextRun({
              text: `  (${project.url})`,
              color: accentHex,
              italics: true,
              size: 20,
            })
          );
        }

        children.push(
          new Paragraph({
            children: projectChildren,
            spacing: { after: 200 },
          })
        );

        if (project.description) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: normalizeText(project.description),
                  color: textHex,
                  size: 20,
                }),
              ],
              spacing: { after: 200 },
            })
          );
        }

        if (project.technologies && project.technologies.length > 0) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: 'Technologies: ' + project.technologies.join(', '),
                  color: textMutedHex,
                  italics: true,
                  size: 18,
                }),
              ],
              spacing: { after: 200 },
            })
          );
        }

        children.push(
          new Paragraph({
            children: [new TextRun({ text: '' })],
            spacing: { after: 200 },
          })
        );
      });
    }

    // ============ CERTIFICATIONS ============
    if (certifications.length > 0) {
      addSectionHeading('CERTIFICATIONS');
      certifications.forEach((cert) => {
        const certChildren = [
          new TextRun({
            text: cert.name || '',
            color: textDarkHex,
            bold: true,
            size: 20,
          }),
        ];

        if (cert.date) {
          certChildren.push(
            new TextRun({
              text: `\t${formatMonthYear(cert.date)}`,
              color: textMutedHex,
              size: 20,
            })
          );
        }

        children.push(
          new Paragraph({
            children: certChildren,
            spacing: { after: 200 },
          })
        );

        if (cert.issuer) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: cert.issuer,
                  color: textMutedHex,
                  size: 18,
                }),
              ],
              spacing: { after: 200 },
            })
          );
        }

        if (cert.url) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: cert.url,
                  color: accentHex,
                  italics: true,
                  size: 18,
                }),
              ],
              spacing: { after: 200 },
            })
          );
        }

        children.push(
          new Paragraph({
            children: [new TextRun({ text: '' })],
            spacing: { after: 200 },
          })
        );
      });
    }

    // ============ LANGUAGES ============
    if (languages.length > 0) {
      addSectionHeading('LANGUAGES');
      const langText = languages
        .map((l) => (l.level ? `${l.name} (${l.level})` : l.name))
        .filter(Boolean)
        .join('  \u2022  ');
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: langText,
              color: textHex,
              size: 20,
            }),
          ],
          spacing: { after: 400 },
        })
      );
    }

    // ============ LINKS ============
    if (links.length > 0) {
      addSectionHeading('LINKS');
      links.forEach((link) => {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `${link.label}: `,
                color: textDarkHex,
                bold: true,
                size: 20,
              }),
              new TextRun({
                text: link.url,
                color: accentHex,
                italics: true,
                size: 20,
              }),
            ],
            spacing: { after: 200 },
          })
        );
      });
    }

    // ============ CUSTOM SECTIONS ============
    if (customSections.length > 0) {
      customSections.forEach((section) => {
        addSectionHeading((section.title || 'ADDITIONAL').toUpperCase());

        if (section.content) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: normalizeText(section.content),
                  color: textHex,
                  size: 20,
                }),
              ],
              spacing: { after: 200 },
            })
          );
        }

        if (section.items && section.items.length > 0) {
          section.items.forEach((item) => {
            const itemText = typeof item === 'string' ? item : item?.text || item?.name || '';
            if (itemText && itemText.trim()) {
              children.push(
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `\u2022 ${normalizeText(itemText)}`,
                      color: textHex,
                      size: 20,
                    }),
                  ],
                  spacing: { after: 200 },
                })
              );
            }
          });
        }
      });
    }

    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: convertInchesToTwip(1),
                right: convertInchesToTwip(1),
                bottom: convertInchesToTwip(1),
                left: convertInchesToTwip(1),
              },
            },
          },
          children,
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    const outName = generateFilename(
      personalInfo.fullName || (filename || 'Resume').replace(/\.docx$/i, ''),
      '',
      'docx'
    );
    downloadBlob(blob, outName);

    trackAction(ACTIONS.DOCX_EXPORT, { type: 'resume', template });
  } catch (error) {
    console.error('DOCX export failed:', error);
    throw error;
  }
};

// Cover Letter DOCX Export
export const exportCoverLetterToDOCX = async (
  filename = 'cover-letter.docx',
  coverLetterData,
  personalInfo = {}
) => {
  try {
    if (!coverLetterData) {
      throw new Error('Cover letter data not provided');
    }

    const children = [];

    if (personalInfo.fullName) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: personalInfo.fullName,
              bold: true,
              size: 24,
            }),
          ],
          spacing: { after: 100 },
        })
      );
    }

    const contactParts = [];
    if (personalInfo.email) contactParts.push(personalInfo.email);
    if (personalInfo.phone) contactParts.push(personalInfo.phone);
    if (personalInfo.location) contactParts.push(personalInfo.location);
    if (personalInfo.website) contactParts.push(formatUrl(personalInfo.website, 'website'));

    if (contactParts.length > 0) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: contactParts.join(' | '),
              size: 20,
              color: '555555',
            }),
          ],
          spacing: { after: 400 },
        })
      );
    }

    if (coverLetterData.date) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: formatLocalDate(coverLetterData.date),
              size: 22,
            }),
          ],
          spacing: { after: 400 },
        })
      );
    }

    if (coverLetterData.recipientName) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: coverLetterData.recipientName,
              size: 22,
            }),
          ],
          spacing: { after: 100 },
        })
      );
    }

    if (coverLetterData.company) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: coverLetterData.company,
              size: 22,
            }),
          ],
          spacing: { after: 400 },
        })
      );
    }

    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: coverLetterData.salutation || 'Dear Hiring Manager,',
            size: 22,
          }),
        ],
        spacing: { after: 300 },
      })
    );

    if (coverLetterData.bodyParagraphs && coverLetterData.bodyParagraphs.length > 0) {
      coverLetterData.bodyParagraphs.forEach((paragraph) => {
        if (paragraph.text && paragraph.text.trim()) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: paragraph.text.trim(),
                  size: 22,
                }),
              ],
              spacing: { after: 300, line: 360 },
              alignment: AlignmentType.JUSTIFIED,
            })
          );
        }
      });
    }

    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: coverLetterData.closing || 'Sincerely,',
            size: 22,
          }),
        ],
        spacing: { before: 400, after: 600 },
      })
    );

    if (coverLetterData.signature) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: coverLetterData.signature,
              size: 22,
            }),
          ],
        })
      );
    }

    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: convertInchesToTwip(1),
                right: convertInchesToTwip(1),
                bottom: convertInchesToTwip(1),
                left: convertInchesToTwip(1),
              },
            },
          },
          children,
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    const outName = generateFilename(
      coverLetterData.company || (filename || 'Cover_Letter').replace(/\.docx$/i, ''),
      '',
      'docx'
    );
    downloadBlob(blob, outName);

    trackAction(ACTIONS.DOCX_EXPORT, { type: 'cover_letter' });

    return true;
  } catch (error) {
    console.error('Error exporting cover letter DOCX:', error);
    throw new Error('Failed to export DOCX: ' + error.message);
  }
};
