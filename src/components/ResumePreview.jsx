import { TEMPLATE_CONFIGS } from '../lib/templateConfig';
import { formatDateRange, formatMonthYear } from '../lib/templateMetadata';

const getFontFamily = (fontId) => {
  return fontId === 'times'
    ? '"Times New Roman", Times, serif'
    : 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
};

export default function ResumePreview({ id, data, template = 'classic' }) {
  const personalInfo = data?.personalInfo || {};
  const experience = data?.experience || [];
  const education = data?.education || [];
  const skills = data?.skills || [];
  const projects = data?.projects || [];
  const certifications = data?.certifications || [];
  const languages = data?.languages || [];
  const links = data?.links || [];
  const customSections = data?.customSections || [];

  const colors = TEMPLATE_CONFIGS[template] || TEMPLATE_CONFIGS.classic;
  const layout = colors.layout || 'single-column';

  const formatUrl = (url, type) => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    if (type === 'linkedin') return `https://linkedin.com/in/${url}`;
    if (type === 'github') return `https://github.com/${url}`;
    return `https://${url}`;
  };

  const normalizeText = (text) => {
    if (!text) return '';
    return text.replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim();
  };

  const isLeftHeader = colors.headerStyle === 'left';

  const getBulletChar = () => {
    switch (colors.bulletStyle) {
      case 'arrow':
        return '▸';
      case 'dash':
        return '–';
      default:
        return '•';
    }
  };

  const bulletChar = getBulletChar();

  const getSectionTitleStyle = () => {
    const baseStyle = {
      fontSize: colors.sectionTitleSize,
      fontWeight: 'bold',
      textTransform: 'uppercase',
      letterSpacing: '1px',
      marginBottom: '8px',
    };

    switch (colors.sectionStyle) {
      case 'colorbar':
        return {
          ...baseStyle,
          color: colors.accentColor,
          borderLeft: `3px solid ${colors.accentColor}`,
          paddingTop: '0',
          paddingRight: '0',
          paddingBottom: '4px',
          paddingLeft: '8px',
          borderBottom: 'none',
        };
      case 'box':
        return {
          ...baseStyle,
          color: colors.textDark,
          backgroundColor: '#f3f4f6',
          paddingTop: '6px',
          paddingRight: '10px',
          paddingBottom: '6px',
          paddingLeft: '10px',
          borderRadius: '2px',
          borderBottom: 'none',
        };
      case 'none':
        return {
          ...baseStyle,
          color: colors.textDark,
          borderBottom: 'none',
          marginBottom: '6px',
          paddingTop: '0',
          paddingRight: '0',
          paddingBottom: '0',
          paddingLeft: '0',
        };
      default:
        return {
          ...baseStyle,
          color: colors.textDark,
          borderBottom: `${colors.borderWidth} solid ${colors.border}`,
          paddingTop: '0',
          paddingRight: '0',
          paddingBottom: '4px',
          paddingLeft: '0',
        };
    }
  };

  const renderBulletList = (bullets, fontSize = '9px') => (
    <ul style={{ fontSize, color: colors.text, margin: '0', paddingLeft: '4px', listStyleType: 'none' }}>
      {bullets.map((bullet, index) => {
        const text = typeof bullet === 'string' ? bullet : bullet?.text || bullet?.name || '';
        if (!text || !text.trim()) return null;
        return (
          <li
            key={index}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '6px',
              marginBottom: '2px',
              lineHeight: '1.35',
              textAlign: 'left',
            }}
          >
            <span style={{ color: colors.accentColor, flexShrink: 0 }}>{bulletChar}</span>
            <span>{normalizeText(text)}</span>
          </li>
        );
      })}
    </ul>
  );

  const headerLinks = [
    personalInfo.website
      ? { label: formatUrl(personalInfo.website, 'website'), href: formatUrl(personalInfo.website, 'website') }
      : null,
    personalInfo.linkedin
      ? { label: formatUrl(personalInfo.linkedin, 'linkedin'), href: formatUrl(personalInfo.linkedin, 'linkedin') }
      : null,
    personalInfo.github
      ? { label: formatUrl(personalInfo.github, 'github'), href: formatUrl(personalInfo.github, 'github') }
      : null,
  ].filter(Boolean);

  // Render sidebar layout
  const renderSidebarLayout = () => (
    <div
      id={id}
      style={{
        fontFamily: getFontFamily(colors.fontFamily),
        width: '816px',
        minHeight: '1056px',
        display: 'flex',
        backgroundColor: '#ffffff',
        color: colors.text,
        lineHeight: '1.5',
      }}
    >
      {/* Sidebar */}
      <aside
        style={{
          width: colors.sidebarWidth || '25%',
          backgroundColor: colors.sidebarBg || '#f3f4f6',
          padding: '40px 25px',
          color: colors.text,
          borderRight: `1px solid ${colors.border}`,
        }}
      >
        <h1
          style={{
            fontSize: colors.nameSize,
            fontWeight: 'bold',
            color: colors.accentColor,
            marginBottom: '16px',
            letterSpacing: '0.5px',
          }}
        >
          {personalInfo.fullName || 'Your Name'}
        </h1>

        {/* Contact Info in Sidebar */}
        <div style={{ fontSize: '9px', color: colors.textMuted, marginBottom: '16px', lineHeight: '1.6' }}>
          {personalInfo.email && <div style={{ wordBreak: 'break-word' }}>{personalInfo.email}</div>}
          {personalInfo.phone && <div>{personalInfo.phone}</div>}
          {personalInfo.location && <div>{personalInfo.location}</div>}
          {personalInfo.website && (
            <div>
              <a href={formatUrl(personalInfo.website, 'website')} style={{ color: colors.accentColor, textDecoration: 'none' }}>
                Website
              </a>
            </div>
          )}
          {personalInfo.linkedin && (
            <div>
              <a href={formatUrl(personalInfo.linkedin, 'linkedin')} style={{ color: colors.accentColor, textDecoration: 'none' }}>
                LinkedIn
              </a>
            </div>
          )}
          {personalInfo.github && (
            <div>
              <a href={formatUrl(personalInfo.github, 'github')} style={{ color: colors.accentColor, textDecoration: 'none' }}>
                GitHub
              </a>
            </div>
          )}
        </div>

        {/* Skills in Sidebar */}
        {skills.length > 0 && (
          <section style={{ marginBottom: '16px' }}>
            <h2 style={{ ...getSectionTitleStyle(), fontSize: colors.sectionTitleSize, marginBottom: '8px' }}>
              Skills
            </h2>
            <div style={{ fontSize: '9px', color: colors.text, lineHeight: '1.6' }}>
              {skills.map((skill) => (
                <div key={skill.id} style={{ marginBottom: '4px' }}>
                  {skill.name}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Languages in Sidebar */}
        {languages && languages.length > 0 && (
          <section style={{ marginBottom: '16px' }}>
            <h2 style={{ ...getSectionTitleStyle(), fontSize: colors.sectionTitleSize, marginBottom: '8px' }}>
              Languages
            </h2>
            <div style={{ fontSize: '9px', color: colors.text, lineHeight: '1.6' }}>
              {languages.map((lang, idx) => (
                <div key={lang.id || idx} style={{ marginBottom: '4px' }}>
                  {lang.name}
                  {lang.level && ` (${lang.level})`}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Links in Sidebar */}
        {links && links.length > 0 && (
          <section style={{ marginBottom: '16px' }}>
            <h2 style={{ ...getSectionTitleStyle(), fontSize: colors.sectionTitleSize, marginBottom: '8px' }}>
              Links
            </h2>
            <div style={{ fontSize: '9px', color: colors.text, lineHeight: '1.5' }}>
              {links.map((link, idx) => (
                <div key={link.id || idx} style={{ marginBottom: '5px', wordBreak: 'break-all' }}>
                  <div style={{ fontWeight: 'bold', color: colors.textDark }}>{link.label}</div>
                  <a href={formatUrl(link.url, 'link')} style={{ color: colors.accentColor, textDecoration: 'none' }}>
                    {link.url}
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '40px 35px' }}>
        {personalInfo.summary && (
          <section style={{ marginBottom: '12px' }}>
            <h2 style={getSectionTitleStyle()}>Professional Summary</h2>
            <p style={{ fontSize: '9px', lineHeight: '1.4', color: colors.text, textAlign: 'left', marginBottom: '0' }}>
              {normalizeText(personalInfo.summary)}
            </p>
          </section>
        )}

        {experience.length > 0 && (
          <section style={{ marginBottom: '12px' }}>
            <h2 style={getSectionTitleStyle()}>Professional Experience</h2>
            <div>
              {experience.map((exp, expIndex) => (
                <div key={exp.id} style={{ marginBottom: expIndex < experience.length - 1 ? '8px' : '0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <h3 style={{ fontSize: '10px', fontWeight: 'bold', color: colors.textDark, margin: '0 0 2px 0' }}>
                      {exp.position}
                    </h3>
                    <span style={{ fontSize: '9px', color: colors.textLight }}>
                      {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                    </span>
                  </div>
                  <div style={{ fontSize: '9px', color: colors.textMuted, fontStyle: 'italic', marginBottom: '2px' }}>
                    {exp.company}
                    {exp.location ? `, ${exp.location}` : ''}
                  </div>
                  {exp.bullets && exp.bullets.length > 0 && renderBulletList(exp.bullets, '9px')}
                </div>
              ))}
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section style={{ marginBottom: '12px' }}>
            <h2 style={getSectionTitleStyle()}>Education</h2>
            <div>
              {education.map((edu, eduIndex) => (
                <div key={edu.id} style={{ marginBottom: eduIndex < education.length - 1 ? '6px' : '0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <h3 style={{ fontSize: '10px', fontWeight: 'bold', color: colors.textDark, margin: '0 0 2px 0' }}>
                      {edu.degree}
                    </h3>
                    <span style={{ fontSize: '9px', color: colors.textLight }}>
                      {formatDateRange(edu.startDate, edu.endDate, false)}
                    </span>
                  </div>
                  <div style={{ fontSize: '9px', color: colors.textMuted }}>
                    {edu.school}
                    {edu.location ? `, ${edu.location}` : ''}
                    {edu.gpa && <span> | GPA: {edu.gpa}</span>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {projects && projects.length > 0 && (
          <section style={{ marginBottom: '12px' }}>
            <h2 style={getSectionTitleStyle()}>Projects</h2>
            <div>
              {projects.map((project, projIndex) => (
                <div key={project.id} style={{ marginBottom: projIndex < projects.length - 1 ? '8px' : '0' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: '10px', fontWeight: 'bold', color: colors.textDark, margin: '0' }}>
                      {project.name}
                    </h3>
                    {project.url && (
                      <a
                        href={formatUrl(project.url, 'link')}
                        style={{ fontSize: '8px', color: colors.accentColor, textDecoration: 'none' }}
                      >
                        {project.url}
                      </a>
                    )}
                  </div>
                  <p style={{ fontSize: '9px', color: colors.text, lineHeight: '1.3', textAlign: 'left', margin: '1px 0 0 0' }}>
                    {normalizeText(project.description)}
                  </p>
                  {project.technologies && project.technologies.length > 0 && (
                    <div style={{ fontSize: '8px', color: colors.textLight, marginTop: '2px', fontStyle: 'italic' }}>
                      Technologies: {project.technologies.join(', ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {certifications && certifications.length > 0 && (
          <section style={{ marginBottom: '12px' }}>
            <h2 style={getSectionTitleStyle()}>Certifications</h2>
            <div>
              {certifications.map((cert, certIndex) => (
                <div key={cert.id || certIndex} style={{ marginBottom: certIndex < certifications.length - 1 ? '6px' : '0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <h3 style={{ fontSize: '10px', fontWeight: 'bold', color: colors.textDark, margin: '0' }}>
                      {cert.name}
                    </h3>
                    {cert.date && <span style={{ fontSize: '8px', color: colors.textLight }}>{formatMonthYear(cert.date)}</span>}
                  </div>
                  {cert.issuer && <div style={{ fontSize: '9px', color: colors.textMuted }}>{cert.issuer}</div>}
                  {cert.url && (
                    <a
                      href={formatUrl(cert.url, 'link')}
                      style={{ fontSize: '8px', color: colors.accentColor, textDecoration: 'none' }}
                    >
                      View Certificate
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {customSections &&
          customSections.length > 0 &&
          customSections.map((section, sectionIndex) => (
            <section key={section.id || sectionIndex} style={{ marginBottom: '12px' }}>
              <h2 style={getSectionTitleStyle()}>{section.title || 'Additional'}</h2>
              {section.content && (
                <p style={{ fontSize: '9px', lineHeight: '1.4', color: colors.text, textAlign: 'left', margin: '0 0 4px 0' }}>
                  {normalizeText(section.content)}
                </p>
              )}
              {section.items && section.items.length > 0 && renderBulletList(section.items, '9px')}
            </section>
          ))}
      </main>
    </div>
  );

  // Render two-column layout
  const renderTwoColumnLayout = () => (
    <div
      id={id}
      style={{
        fontFamily: getFontFamily(colors.fontFamily),
        width: '816px',
        minHeight: '1056px',
        display: 'flex',
        backgroundColor: '#ffffff',
        color: colors.text,
        lineHeight: '1.5',
      }}
    >
      {/* Left Column */}
      <aside
        style={{
          width: colors.sidebarWidth || '35%',
          padding: '40px 25px',
          color: colors.text,
          borderRight: `1px solid ${colors.border}`,
        }}
      >
        <h1
          style={{
            fontSize: colors.nameSize,
            fontWeight: 'bold',
            color: colors.textDark,
            marginBottom: '12px',
            letterSpacing: '0.5px',
          }}
        >
          {personalInfo.fullName || 'Your Name'}
        </h1>

        <div style={{ fontSize: '8px', color: colors.textMuted, marginBottom: '12px', lineHeight: '1.5' }}>
          {personalInfo.email && <div style={{ wordBreak: 'break-word' }}>{personalInfo.email}</div>}
          {personalInfo.phone && <div>{personalInfo.phone}</div>}
          {personalInfo.location && <div>{personalInfo.location}</div>}
          {personalInfo.website && (
            <div>
              <a href={formatUrl(personalInfo.website, 'website')} style={{ color: colors.accentColor, textDecoration: 'none' }}>
                Website
              </a>
            </div>
          )}
          {personalInfo.linkedin && (
            <div>
              <a href={formatUrl(personalInfo.linkedin, 'linkedin')} style={{ color: colors.accentColor, textDecoration: 'none' }}>
                LinkedIn
              </a>
            </div>
          )}
          {personalInfo.github && (
            <div>
              <a href={formatUrl(personalInfo.github, 'github')} style={{ color: colors.accentColor, textDecoration: 'none' }}>
                GitHub
              </a>
            </div>
          )}
        </div>

        {skills.length > 0 && (
          <section style={{ marginBottom: '12px' }}>
            <h2 style={{ ...getSectionTitleStyle(), fontSize: '9px', marginBottom: '6px' }}>Skills</h2>
            <div style={{ fontSize: '8px', color: colors.text, lineHeight: '1.5' }}>
              {skills.map((skill) => (
                <div key={skill.id} style={{ marginBottom: '3px' }}>
                  {skill.name}
                </div>
              ))}
            </div>
          </section>
        )}

        {languages && languages.length > 0 && (
          <section style={{ marginBottom: '12px' }}>
            <h2 style={{ ...getSectionTitleStyle(), fontSize: '9px', marginBottom: '6px' }}>Languages</h2>
            <div style={{ fontSize: '8px', color: colors.text, lineHeight: '1.5' }}>
              {languages.map((lang, idx) => (
                <div key={lang.id || idx} style={{ marginBottom: '3px' }}>
                  {lang.name}
                  {lang.level && ` (${lang.level})`}
                </div>
              ))}
            </div>
          </section>
        )}

        {links && links.length > 0 && (
          <section style={{ marginBottom: '12px' }}>
            <h2 style={{ ...getSectionTitleStyle(), fontSize: '9px', marginBottom: '6px' }}>Links</h2>
            <div style={{ fontSize: '8px', color: colors.text, lineHeight: '1.5' }}>
              {links.map((link, idx) => (
                <div key={link.id || idx} style={{ marginBottom: '4px', wordBreak: 'break-all' }}>
                  <div style={{ fontWeight: 'bold', color: colors.textDark }}>{link.label}</div>
                  <a href={formatUrl(link.url, 'link')} style={{ color: colors.accentColor, textDecoration: 'none' }}>
                    {link.url}
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}

        {personalInfo.summary && (
          <section style={{ marginBottom: '12px' }}>
            <h2 style={{ ...getSectionTitleStyle(), fontSize: '9px', marginBottom: '6px' }}>Summary</h2>
            <p style={{ fontSize: '8px', lineHeight: '1.3', color: colors.text, textAlign: 'left', margin: '0' }}>
              {normalizeText(personalInfo.summary)}
            </p>
          </section>
        )}
      </aside>

      {/* Right Column */}
      <main style={{ flex: 1, padding: '40px 30px' }}>
        {experience.length > 0 && (
          <section style={{ marginBottom: '12px' }}>
            <h2 style={getSectionTitleStyle()}>Experience</h2>
            <div>
              {experience.map((exp, expIndex) => (
                <div key={exp.id} style={{ marginBottom: expIndex < experience.length - 1 ? '8px' : '0' }}>
                  <h3 style={{ fontSize: '10px', fontWeight: 'bold', color: colors.textDark, margin: '0 0 2px 0' }}>
                    {exp.position}
                  </h3>
                  <div style={{ fontSize: '9px', color: colors.textMuted, fontStyle: 'italic', marginBottom: '2px' }}>
                    {exp.company} {exp.location && `• ${exp.location}`}
                  </div>
                  <div style={{ fontSize: '9px', color: colors.textLight, marginBottom: '3px' }}>
                    {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                  </div>
                  {exp.bullets && exp.bullets.length > 0 && renderBulletList(exp.bullets, '9px')}
                </div>
              ))}
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section style={{ marginBottom: '12px' }}>
            <h2 style={getSectionTitleStyle()}>Education</h2>
            <div>
              {education.map((edu, eduIndex) => (
                <div key={edu.id} style={{ marginBottom: eduIndex < education.length - 1 ? '6px' : '0' }}>
                  <h3 style={{ fontSize: '10px', fontWeight: 'bold', color: colors.textDark, margin: '0 0 2px 0' }}>
                    {edu.degree}
                  </h3>
                  <div style={{ fontSize: '9px', color: colors.textMuted }}>
                    {edu.school}
                    {edu.location && ` • ${edu.location}`}
                    {edu.gpa && ` | GPA: ${edu.gpa}`}
                  </div>
                  <div style={{ fontSize: '9px', color: colors.textLight }}>
                    {formatDateRange(edu.startDate, edu.endDate, false)}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {projects && projects.length > 0 && (
          <section style={{ marginBottom: '12px' }}>
            <h2 style={getSectionTitleStyle()}>Projects</h2>
            <div>
              {projects.map((project, projIndex) => (
                <div key={project.id} style={{ marginBottom: projIndex < projects.length - 1 ? '8px' : '0' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: '10px', fontWeight: 'bold', color: colors.textDark, margin: '0 0 2px 0' }}>
                      {project.name}
                    </h3>
                    {project.url && (
                      <a
                        href={formatUrl(project.url, 'link')}
                        style={{ fontSize: '8px', color: colors.accentColor, textDecoration: 'none' }}
                      >
                        {project.url}
                      </a>
                    )}
                  </div>
                  <p style={{ fontSize: '9px', color: colors.text, margin: '0 0 2px 0', lineHeight: '1.3' }}>
                    {normalizeText(project.description)}
                  </p>
                  {project.technologies && project.technologies.length > 0 && (
                    <div style={{ fontSize: '8px', color: colors.textLight, fontStyle: 'italic' }}>
                      Technologies: {project.technologies.join(', ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {certifications && certifications.length > 0 && (
          <section style={{ marginBottom: '12px' }}>
            <h2 style={getSectionTitleStyle()}>Certifications</h2>
            <div>
              {certifications.map((cert, certIndex) => (
                <div key={cert.id || certIndex} style={{ marginBottom: certIndex < certifications.length - 1 ? '6px' : '0' }}>
                  <h3 style={{ fontSize: '10px', fontWeight: 'bold', color: colors.textDark, margin: '0' }}>
                    {cert.name}
                  </h3>
                  {(cert.issuer || cert.date) && (
                    <div style={{ fontSize: '8px', color: colors.textMuted }}>
                      {[cert.issuer, formatMonthYear(cert.date)].filter(Boolean).join(' • ')}
                    </div>
                  )}
                  {cert.url && (
                    <a
                      href={formatUrl(cert.url, 'link')}
                      style={{ fontSize: '8px', color: colors.accentColor, textDecoration: 'none' }}
                    >
                      View Certificate
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {customSections &&
          customSections.length > 0 &&
          customSections.map((section, sectionIndex) => (
            <section key={section.id || sectionIndex} style={{ marginBottom: '12px' }}>
              <h2 style={getSectionTitleStyle()}>{section.title || 'Additional'}</h2>
              {section.content && (
                <p style={{ fontSize: '9px', lineHeight: '1.4', color: colors.text, textAlign: 'left', margin: '0 0 4px 0' }}>
                  {normalizeText(section.content)}
                </p>
              )}
              {section.items && section.items.length > 0 && renderBulletList(section.items, '9px')}
            </section>
          ))}
      </main>
    </div>
  );

  // Render single-column layout (default)
  const singleColumnLayout = (
    <div
      id={id}
      style={{
        fontFamily: getFontFamily(colors.fontFamily),
        width: '816px',
        minHeight: '1056px',
        padding: '50px',
        backgroundColor: '#ffffff',
        color: colors.text,
        lineHeight: '1.5',
      }}
    >
      {/* Header */}
      <header
        style={{
          textAlign: isLeftHeader ? 'left' : 'center',
          marginBottom: '16px',
          paddingBottom: '12px',
          borderBottom: `${colors.borderWidth} solid ${colors.borderDark}`,
        }}
      >
        <h1
          style={{
            fontSize: colors.nameSize,
            fontWeight: 'bold',
            color: colors.textDark,
            marginBottom: '8px',
            letterSpacing: template === 'modern' ? '1px' : '0.5px',
          }}
        >
          {personalInfo.fullName || 'Your Name'}
        </h1>

        <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '4px' }}>
          {[personalInfo.email, personalInfo.phone, personalInfo.location].filter(Boolean).join('  |  ')}
        </div>

        {headerLinks.length > 0 && (
          <div style={{ fontSize: '10px', color: colors.accentColor }}>
            {headerLinks.map((link, idx) => (
              <span key={link.href + idx}>
                <a href={link.href} style={{ color: colors.accentColor, textDecoration: 'none' }}>
                  {link.label}
                </a>
                {idx < headerLinks.length - 1 && (
                  <span style={{ color: colors.textMuted }}>{'  |  '}</span>
                )}
              </span>
            ))}
          </div>
        )}
      </header>

      {personalInfo.summary && (
        <section style={{ marginBottom: '16px' }}>
          <h2 style={getSectionTitleStyle()}>Professional Summary</h2>
          <p style={{ fontSize: '10px', lineHeight: '1.5', color: colors.text, textAlign: 'left' }}>
            {normalizeText(personalInfo.summary)}
          </p>
        </section>
      )}

      {experience.length > 0 && (
        <section style={{ marginBottom: '16px' }}>
          <h2 style={getSectionTitleStyle()}>Professional Experience</h2>
          <div>
            {experience.map((exp, expIndex) => (
              <div key={exp.id} style={{ marginBottom: expIndex < experience.length - 1 ? '12px' : '0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <h3 style={{ fontSize: '11px', fontWeight: 'bold', color: colors.textDark }}>{exp.position}</h3>
                  <span style={{ fontSize: '10px', color: colors.textLight }}>
                    {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                  </span>
                </div>
                <div style={{ fontSize: '10px', color: colors.textMuted, fontStyle: 'italic', marginBottom: '4px' }}>
                  {exp.company}
                  {exp.location ? `, ${exp.location}` : ''}
                </div>
                {exp.bullets && exp.bullets.length > 0 && renderBulletList(exp.bullets, '10px')}
              </div>
            ))}
          </div>
        </section>
      )}

      {education.length > 0 && (
        <section style={{ marginBottom: '16px' }}>
          <h2 style={getSectionTitleStyle()}>Education</h2>
          <div>
            {education.map((edu, eduIndex) => (
              <div key={edu.id} style={{ marginBottom: eduIndex < education.length - 1 ? '8px' : '0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <h3 style={{ fontSize: '11px', fontWeight: 'bold', color: colors.textDark }}>{edu.degree}</h3>
                  <span style={{ fontSize: '10px', color: colors.textLight }}>
                    {formatDateRange(edu.startDate, edu.endDate, false)}
                  </span>
                </div>
                <div style={{ fontSize: '10px', color: colors.textMuted }}>
                  {edu.school}
                  {edu.location ? `, ${edu.location}` : ''}
                  {edu.gpa && <span> | GPA: {edu.gpa}</span>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {skills.length > 0 && (
        <section style={{ marginBottom: '16px' }}>
          <h2 style={getSectionTitleStyle()}>Skills</h2>
          <div style={{ fontSize: '10px', color: colors.text, lineHeight: '1.5' }}>
            {skills.map((skill, index) => (
              <span key={skill.id}>
                {skill.name}
                {index < skills.length - 1 && (
                  <span style={{ color: colors.textLight }}> {bulletChar} </span>
                )}
              </span>
            ))}
          </div>
        </section>
      )}

      {projects && projects.length > 0 && (
        <section style={{ marginBottom: '16px' }}>
          <h2 style={getSectionTitleStyle()}>Projects</h2>
          <div>
            {projects.map((project, projIndex) => (
              <div key={project.id} style={{ marginBottom: projIndex < projects.length - 1 ? '10px' : '0' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
                  <h3 style={{ fontSize: '11px', fontWeight: 'bold', color: colors.textDark }}>{project.name}</h3>
                  {project.url && (
                    <a
                      href={formatUrl(project.url, 'link')}
                      style={{ fontSize: '9px', color: colors.accentColor, textDecoration: 'none' }}
                    >
                      {project.url}
                    </a>
                  )}
                </div>
                <p style={{ fontSize: '10px', color: colors.text, marginTop: '2px', lineHeight: '1.4', textAlign: 'left' }}>
                  {normalizeText(project.description)}
                </p>
                {project.technologies && project.technologies.length > 0 && (
                  <div style={{ fontSize: '9px', color: colors.textLight, marginTop: '2px', fontStyle: 'italic' }}>
                    Technologies: {project.technologies.join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {certifications && certifications.length > 0 && (
        <section style={{ marginBottom: '16px' }}>
          <h2 style={getSectionTitleStyle()}>Certifications</h2>
          <div>
            {certifications.map((cert, certIndex) => (
              <div key={cert.id || certIndex} style={{ marginBottom: certIndex < certifications.length - 1 ? '6px' : '0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <h3 style={{ fontSize: '10px', fontWeight: 'bold', color: colors.textDark }}>{cert.name}</h3>
                  {cert.date && <span style={{ fontSize: '9px', color: colors.textLight }}>{formatMonthYear(cert.date)}</span>}
                </div>
                {cert.issuer && <div style={{ fontSize: '9px', color: colors.textMuted }}>{cert.issuer}</div>}
                {cert.url && (
                  <a
                    href={formatUrl(cert.url, 'link')}
                    style={{ fontSize: '9px', color: colors.accentColor, textDecoration: 'none' }}
                  >
                    View Certificate
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {languages && languages.length > 0 && (
        <section style={{ marginBottom: '16px' }}>
          <h2 style={getSectionTitleStyle()}>Languages</h2>
          <div style={{ fontSize: '10px', color: colors.text, lineHeight: '1.5' }}>
            {languages.map((lang, index) => (
              <span key={lang.id || index}>
                {lang.name}
                {lang.level && ` (${lang.level})`}
                {index < languages.length - 1 && (
                  <span style={{ color: colors.textLight }}> {bulletChar} </span>
                )}
              </span>
            ))}
          </div>
        </section>
      )}

      {links && links.length > 0 && (
        <section style={{ marginBottom: '16px' }}>
          <h2 style={getSectionTitleStyle()}>Links</h2>
          <div style={{ fontSize: '10px', color: colors.text, lineHeight: '1.6' }}>
            {links.map((link, index) => (
              <div key={link.id || index} style={{ marginBottom: index < links.length - 1 ? '3px' : '0' }}>
                <span style={{ fontWeight: 'bold', color: colors.textDark }}>{link.label}: </span>
                <a href={formatUrl(link.url, 'link')} style={{ color: colors.accentColor, textDecoration: 'none' }}>
                  {link.url}
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {customSections &&
        customSections.length > 0 &&
        customSections.map((section, sectionIndex) => (
          <section key={section.id || sectionIndex} style={{ marginBottom: '16px' }}>
            <h2 style={getSectionTitleStyle()}>{section.title || 'Additional'}</h2>
            {section.content && (
              <p style={{ fontSize: '10px', lineHeight: '1.5', color: colors.text, textAlign: 'left' }}>
                {normalizeText(section.content)}
              </p>
            )}
            {section.items && section.items.length > 0 && renderBulletList(section.items, '10px')}
          </section>
        ))}
    </div>
  );

  if (layout === 'sidebar') {
    return renderSidebarLayout();
  }
  if (layout === 'two-column') {
    return renderTwoColumnLayout();
  }
  return singleColumnLayout;
}

export const RESUME_TEMPLATES = Object.values(TEMPLATE_CONFIGS).map((config) => ({
  id: config.id,
  name: config.name,
  description: config.description,
  category: config.category,
  layout: config.layout,
  accentColor: config.accentColor,
}));

export { TEMPLATE_CONFIGS, TEMPLATE_CATEGORIES } from '../lib/templateConfig';
