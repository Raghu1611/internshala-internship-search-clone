import { ChevronDown } from 'lucide-react';
import React from 'react';

export default function TopNav() {
  return (
    <header className="top-nav">
      <a className="brand" href="https://internshala.com/internships/" aria-label="Internshala">
        <span className="brand-mark">i</span>
        <span>Internshala</span>
      </a>

      <nav className="nav-links" aria-label="Primary navigation">
        <a href="https://internshala.com/internships/">Internships</a>
        <a href="https://internshala.com/jobs/">Jobs</a>
        <a href="https://trainings.internshala.com/">
          Courses <span className="offer-pill">OFFER</span>
        </a>
        <a href="https://internshala.com/contact">Contact Us</a>
      </nav>

      <div className="nav-actions">
        <button className="ghost-button" type="button">
          Login
        </button>
        <button className="primary-button compact" type="button">
          Register
          <ChevronDown aria-hidden="true" size={15} />
        </button>
      </div>
    </header>
  );
}
