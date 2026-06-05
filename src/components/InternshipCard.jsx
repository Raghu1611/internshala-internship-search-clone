import { BadgeCheck, Bookmark, BriefcaseBusiness, ChevronRight, Clock3, IndianRupee, MapPin } from 'lucide-react';
import React from 'react';
import { MAX_SKILLS_SHOWN } from '../data/constants.js';

export default function InternshipCard({ internship }) {
  return (
    <article className="internship-card">
      <div className="card-topline">
        {internship.isActivelyHiring ? (
          <span className="hiring-badge">
            <BadgeCheck aria-hidden="true" size={14} />
            Actively hiring
          </span>
        ) : (
          <span />
        )}
        <button className="bookmark-button" type="button" aria-label={`Save ${internship.title}`}>
          <Bookmark aria-hidden="true" size={17} />
        </button>
      </div>

      <div className="card-main">
        <div className="company-logo" aria-hidden="true">
          {internship.logoUrl ? <img src={internship.logoUrl} alt="" /> : getInitials(internship.company)}
        </div>

        <div className="card-content">
          <h3>{internship.title}</h3>
          <p className="company-name">{internship.company}</p>

          <div className="meta-grid" aria-label="Internship details">
            <span>
              <MapPin aria-hidden="true" size={16} />
              {internship.location}
            </span>
            <span>
              <IndianRupee aria-hidden="true" size={16} />
              {internship.stipend}
            </span>
            <span>
              <Clock3 aria-hidden="true" size={16} />
              {internship.duration}
            </span>
            <span>
              <BriefcaseBusiness aria-hidden="true" size={16} />
              {internship.postedAt}
            </span>
          </div>

          <p className="description">{internship.description}</p>

          <div className="skills-row">
            {internship.skills.slice(0, MAX_SKILLS_SHOWN).map((skill) => (
              <span key={skill}>{skill}</span>
            ))}
          </div>

          <div className="card-footer">
            <div className="badges-row">
              {internship.isEarlyApplicant ? <span>Be an early applicant</span> : null}
              {internship.hasJobOffer ? <span>Job offer post internship</span> : null}
              {internship.isPartTime ? <span>Part time</span> : null}
            </div>
            <a href={internship.applyLink} target="_blank" rel="noreferrer">
              View details
              <ChevronRight aria-hidden="true" size={16} />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

function getInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}
