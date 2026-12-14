import { timeline } from '../data/timeline';
import './about.css';

export default function About() {
  return (
    <div className="about-view">
      <article className="about-print">
        <header>
          <div className="about-art" />
          <h1>About me</h1>
          <p>01 &nbsp; / &nbsp; Software Engineer</p>
        </header>
        <div className="about-history">
          <div className="about-heading">
            <h2>Carl Liu</h2>
            <div className="about-key">
              <span>Work</span>
              <span>Education</span>
            </div>
          </div>
          <ol>
            {timeline.map((entry) => (
              <li key={entry.company} className={entry.education ? 'degree' : ''}>
                <div className="about-stop">
                  <h3>{entry.company}</h3>
                  <span>{entry.date}</span>
                </div>
                <p className="about-role">
                  {entry.role}
                  {entry.location && <span> · {entry.location}</span>}
                </p>
                {entry.detail && <p className="about-detail">{entry.detail}</p>}
              </li>
            ))}
          </ol>
        </div>
      </article>
    </div>
  );
}
