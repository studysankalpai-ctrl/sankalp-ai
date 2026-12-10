import React from 'react';
import { RESUME_ACCENTS, EMPTY_RESUME_DATA } from '../../lib/resumeCatalog';

const resolveAccentHex = (accentId) => {
  const found = RESUME_ACCENTS.find((a) => a.id === accentId);
  return found ? found.hex : '#0369a1';
};

const nonEmptyBullets = (arr) => (Array.isArray(arr) ? arr.filter((b) => b && b.trim()) : []);

/**
 * Shared Section Header styled to match each professional layout template
 */
function SectionHeading({ title, accentHex, layoutMode }) {
  if (layoutMode === 'classic_serif') {
    return (
      <div className="border-b border-neutral-800 pb-0.5 mb-1.5 mt-3">
        <h3 className="font-serif text-[11px] font-bold uppercase tracking-[0.12em] text-neutral-900">
          {title}
        </h3>
      </div>
    );
  }
  if (layoutMode === 'swiss_minimal') {
    return (
      <div className="flex items-center gap-2 mb-1.5 mt-3">
        <span className="w-2 h-2 rounded-xs shrink-0" style={{ backgroundColor: accentHex }} />
        <h3 className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-neutral-900">
          {title}
        </h3>
      </div>
    );
  }
  return (
    <div
      className="pb-0.5 mb-1.5 mt-3 border-b-[1.5px]"
      style={{ borderColor: accentHex }}
    >
      <h3
        className="text-[10.5px] font-extrabold uppercase tracking-[0.1em]"
        style={{ color: accentHex }}
      >
        {title}
      </h3>
    </div>
  );
}

/**
 * Live A4 Proportional Paper Renderer across all 6 multi-profession formats.
 */
function ResumePaperPreview({
  data = EMPTY_RESUME_DATA,
  templateId = 'tech_ats',
  accentId = 'sky',
  compact = false,
}) {
  const accentHex = resolveAccentHex(accentId);
  const contact = data?.contact || {};
  const skills = (data?.skills || []).filter((s) => s.items?.trim());
  const experience = (data?.experience || []).filter(
    (e) => e.role?.trim() || e.organization?.trim() || nonEmptyBullets(e.bullets).length > 0
  );
  const projects = (data?.projects || []).filter(
    (p) => p.title?.trim() || p.techStack?.trim() || nonEmptyBullets(p.bullets).length > 0
  );
  const education = (data?.education || []).filter(
    (ed) => ed.degree?.trim() || ed.institution?.trim()
  );
  const certifications = (data?.certifications || []).filter((c) => c && c.trim());
  const achievements = (data?.achievements || []).filter((a) => a && a.trim());

  const contactItems = [
    contact.email,
    contact.phone,
    contact.location,
    contact.linkedin,
    contact.github,
    contact.portfolio,
  ]
    .map((x) => (x || '').trim())
    .filter(Boolean);

  const layoutMode =
    templateId === 'harvard_exec'
      ? 'classic_serif'
      : templateId === 'modern_split'
        ? 'two_column'
        : templateId === 'academic_cv'
          ? 'academic'
          : templateId === 'fresher_onepage'
            ? 'compact_grid'
            : templateId === 'editorial_minimal'
              ? 'swiss_minimal'
              : 'single_sharp';

  const renderExperienceBlock = () =>
    experience.length > 0 && (
      <div>
        <SectionHeading title="Experience" accentHex={accentHex} layoutMode={layoutMode} />
        <div className="space-y-2">
          {experience.map((exp, idx) => (
            <div key={idx} className="space-y-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[11px] font-bold text-neutral-950">
                  {exp.role || 'Role Title'}
                  {exp.organization ? (
                    <span className="font-semibold text-neutral-700"> — {exp.organization}</span>
                  ) : null}
                </p>
                <span className="text-[9.5px] font-medium text-neutral-600 shrink-0">
                  {[exp.duration, exp.location].filter(Boolean).join(' • ')}
                </span>
              </div>
              {nonEmptyBullets(exp.bullets).length > 0 && (
                <ul className="list-disc pl-3.5 space-y-0.5 text-[10px] text-neutral-800 leading-[1.42]">
                  {nonEmptyBullets(exp.bullets).map((b, bi) => (
                    <li key={bi}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    );

  const renderProjectsBlock = () =>
    projects.length > 0 && (
      <div>
        <SectionHeading
          title={layoutMode === 'academic' ? 'Research & Key Projects' : 'Projects'}
          accentHex={accentHex}
          layoutMode={layoutMode}
        />
        <div className="space-y-2">
          {projects.map((proj, idx) => (
            <div key={idx} className="space-y-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[11px] font-bold text-neutral-950">
                  {proj.title || 'Project Title'}
                </p>
                {proj.link && (
                  <span className="text-[9px] font-medium shrink-0" style={{ color: accentHex }}>
                    {proj.link}
                  </span>
                )}
              </div>
              {proj.techStack && (
                <p className="text-[9.5px] font-semibold text-neutral-600">
                  {proj.techStack}
                </p>
              )}
              {nonEmptyBullets(proj.bullets).length > 0 && (
                <ul className="list-disc pl-3.5 space-y-0.5 text-[10px] text-neutral-800 leading-[1.42]">
                  {nonEmptyBullets(proj.bullets).map((b, bi) => (
                    <li key={bi}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    );

  const renderEducationBlock = () =>
    education.length > 0 && (
      <div>
        <SectionHeading title="Education" accentHex={accentHex} layoutMode={layoutMode} />
        <div className="space-y-1.5">
          {education.map((edu, idx) => (
            <div key={idx} className="flex items-baseline justify-between gap-2">
              <div>
                <p className="text-[10.5px] font-bold text-neutral-950">
                  {edu.degree || 'Degree'}
                </p>
                <p className="text-[10px] text-neutral-700">{edu.institution}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[9.5px] font-semibold text-neutral-700">{edu.year}</p>
                {edu.score && <p className="text-[9.5px] font-bold text-neutral-900">{edu.score}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    );

  const renderSkillsBlock = () =>
    skills.length > 0 && (
      <div>
        <SectionHeading title="Skills" accentHex={accentHex} layoutMode={layoutMode} />
        <div className="space-y-1 text-[10px] leading-[1.42] text-neutral-800">
          {skills.map((row, idx) => (
            <p key={idx}>
              {row.category ? (
                <span className="font-bold text-neutral-950">{row.category}: </span>
              ) : null}
              <span>{row.items}</span>
            </p>
          ))}
        </div>
      </div>
    );

  const renderCredsBlock = () =>
    (certifications.length > 0 || achievements.length > 0) && (
      <div>
        <SectionHeading
          title={certifications.length && achievements.length ? 'Certifications & Honors' : certifications.length ? 'Certifications' : 'Achievements'}
          accentHex={accentHex}
          layoutMode={layoutMode}
        />
        <ul className="list-disc pl-3.5 space-y-0.5 text-[10px] text-neutral-800 leading-[1.42]">
          {certifications.map((c, idx) => (
            <li key={`c-${idx}`}>{c}</li>
          ))}
          {achievements.map((a, idx) => (
            <li key={`a-${idx}`}>{a}</li>
          ))}
        </ul>
      </div>
    );

  const sheetClasses = `${
    compact ? 'p-5 text-[9px]' : 'p-7 sm:p-9'
  } bg-white text-neutral-900 w-full min-h-full select-text ${
    layoutMode === 'classic_serif' ? 'font-serif' : 'font-sans'
  }`;

  // Two-column split layout (Modern Studio)
  if (layoutMode === 'two_column') {
    return (
      <div className={`${sheetClasses} grid grid-cols-12 gap-5`}>
        {/* Left Sidebar */}
        <div
          className="col-span-4 rounded-xl p-4 space-y-3 border"
          style={{
            backgroundColor: `${accentHex}0D`,
            borderColor: `${accentHex}26`,
          }}
        >
          <div>
            <h2 className="text-[16px] font-extrabold tracking-tight text-neutral-950 leading-tight">
              {contact.fullName || 'Your Name'}
            </h2>
            {contact.headline && (
              <p className="text-[9.5px] font-semibold mt-1 leading-snug" style={{ color: accentHex }}>
                {contact.headline}
              </p>
            )}
          </div>

          {contactItems.length > 0 && (
            <div className="pt-2 border-t space-y-1 text-[9.5px] text-neutral-700 break-all" style={{ borderColor: `${accentHex}25` }}>
              <p className="text-[9px] font-extrabold uppercase tracking-widest mb-1" style={{ color: accentHex }}>
                Contact
              </p>
              {contactItems.map((c, idx) => (
                <p key={idx}>{c}</p>
              ))}
            </div>
          )}

          {skills.length > 0 && (
            <div className="pt-2 border-t space-y-1.5" style={{ borderColor: `${accentHex}25` }}>
              <p className="text-[9px] font-extrabold uppercase tracking-widest" style={{ color: accentHex }}>
                Core Skills
              </p>
              {skills.map((s, idx) => (
                <div key={idx} className="text-[9.5px] leading-snug">
                  {s.category && <p className="font-bold text-neutral-950">{s.category}</p>}
                  <p className="text-neutral-700">{s.items}</p>
                </div>
              ))}
            </div>
          )}

          {(certifications.length > 0 || achievements.length > 0) && (
            <div className="pt-2 border-t space-y-1" style={{ borderColor: `${accentHex}25` }}>
              <p className="text-[9px] font-extrabold uppercase tracking-widest" style={{ color: accentHex }}>
                Credentials
              </p>
              <ul className="list-disc pl-3 space-y-0.5 text-[9.5px] text-neutral-700 leading-snug">
                {certifications.map((c, i) => (
                  <li key={`c-${i}`}>{c}</li>
                ))}
                {achievements.map((a, i) => (
                  <li key={`a-${i}`}>{a}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Primary Narrative */}
        <div className="col-span-8 space-y-1">
          {data.summary?.trim() && (
            <div>
              <SectionHeading title="Profile" accentHex={accentHex} layoutMode="single_sharp" />
              <p className="text-[10px] text-neutral-800 leading-[1.45]">{data.summary}</p>
            </div>
          )}
          {renderExperienceBlock()}
          {renderProjectsBlock()}
          {renderEducationBlock()}
        </div>
      </div>
    );
  }

  // Swiss Minimal left-rail editorial layout
  if (layoutMode === 'swiss_minimal') {
    return (
      <div className={sheetClasses}>
        <div className="border-l-4 pl-3.5 pb-2 mb-3" style={{ borderColor: accentHex }}>
          <h2 className="text-[19px] font-extrabold tracking-tight text-neutral-950 leading-none">
            {contact.fullName || 'Your Name'}
          </h2>
          {contact.headline && (
            <p className="text-[10.5px] font-semibold mt-1" style={{ color: accentHex }}>
              {contact.headline}
            </p>
          )}
          {contactItems.length > 0 && (
            <p className="text-[9.5px] text-neutral-600 mt-1.5 flex flex-wrap gap-x-2">
              {contactItems.join('  •  ')}
            </p>
          )}
        </div>

        {data.summary?.trim() && (
          <div>
            <SectionHeading title="Summary" accentHex={accentHex} layoutMode={layoutMode} />
            <p className="text-[10px] text-neutral-800 leading-[1.45]">{data.summary}</p>
          </div>
        )}
        {renderExperienceBlock()}
        {renderProjectsBlock()}
        {renderSkillsBlock()}
        {renderEducationBlock()}
        {renderCredsBlock()}
      </div>
    );
  }

  // Classic Centered Header (Harvard Corporate) vs Sharp/Academic/Fresher Left-Aligned Single Column
  const isCentered = layoutMode === 'classic_serif';
  const orderAcademicFirst = layoutMode === 'academic';
  const orderFresherFirst = layoutMode === 'compact_grid';

  return (
    <div className={sheetClasses}>
      {/* Header */}
      <div className={`${isCentered ? 'text-center pb-2.5 border-b-2 border-neutral-900' : 'pb-2.5 border-b border-neutral-200'}`}>
        <h2
          className={`text-[19px] font-extrabold tracking-tight leading-tight ${
            isCentered ? 'uppercase tracking-[0.06em] text-neutral-950' : ''
          }`}
          style={!isCentered ? { color: '#0a0a0a' } : undefined}
        >
          {contact.fullName || 'Your Name'}
        </h2>
        {contact.headline && (
          <p
            className="text-[10.5px] font-semibold mt-0.5"
            style={!isCentered ? { color: accentHex } : undefined}
          >
            {contact.headline}
          </p>
        )}
        {contactItems.length > 0 && (
          <p className={`text-[9.5px] text-neutral-600 mt-1 ${isCentered ? 'justify-center' : ''} flex flex-wrap gap-x-1.5`}>
            {contactItems.join('  |  ')}
          </p>
        )}
      </div>

      {/* Summary */}
      {data.summary?.trim() && (
        <div>
          <SectionHeading
            title={layoutMode === 'compact_grid' ? 'Profile Summary' : 'Summary'}
            accentHex={accentHex}
            layoutMode={layoutMode}
          />
          <p className="text-[10px] text-neutral-800 leading-[1.45]">{data.summary}</p>
        </div>
      )}

      {/* Profession-tuned section order */}
      {orderAcademicFirst ? (
        <>
          {renderEducationBlock()}
          {renderSkillsBlock()}
          {renderProjectsBlock()}
          {renderExperienceBlock()}
          {renderCredsBlock()}
        </>
      ) : orderFresherFirst ? (
        <>
          {renderEducationBlock()}
          {renderSkillsBlock()}
          {renderProjectsBlock()}
          {renderExperienceBlock()}
          {renderCredsBlock()}
        </>
      ) : (
        <>
          {renderSkillsBlock()}
          {renderExperienceBlock()}
          {renderProjectsBlock()}
          {renderEducationBlock()}
          {renderCredsBlock()}
        </>
      )}
    </div>
  );
}

export default React.memo(ResumePaperPreview);
