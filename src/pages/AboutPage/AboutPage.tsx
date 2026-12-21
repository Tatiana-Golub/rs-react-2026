import './AboutPage.css';

export function AboutPage() {
  return (
    <section className="about-page">
      <h1>About</h1>

      <p className="about-description">
        This application is developed by <strong>Tatiana Golub</strong>, a passionate English
        translator and web developer.
      </p>

      <p className="about-description">
        It is part of the{' '}
        <a
          className="about-link"
          href="https://rs.school/courses/reactjs"
          target="_blank"
          rel="noreferrer"
        >
          RS School React Course
        </a>{' '}
        task.
      </p>
    </section>
  );
}
