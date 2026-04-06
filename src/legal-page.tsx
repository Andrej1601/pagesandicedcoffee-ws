import styles from "./legal-page.module.css";

interface LegalSection {
  heading: string;
  body: string;
}

export default function LegalPage({
  title,
  sections,
  basePath = "../",
}: {
  title: string;
  sections: LegalSection[];
  basePath?: string;
}) {
  return (
    <div className={styles.shell}>
      <nav className={styles.nav}>
        <a href={basePath || "/"} className={styles.backLink}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          Zurück
        </a>
      </nav>
      <main className={styles.content}>
        <h1 className={styles.title}>{title}</h1>
        {sections.map((section) => (
          <section key={section.heading} className={styles.section}>
            <h2 className={styles.heading}>{section.heading}</h2>
            <p className={styles.body}>{section.body}</p>
          </section>
        ))}
      </main>
    </div>
  );
}
