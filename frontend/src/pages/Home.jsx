import { useState, useEffect } from "react";
import { getProfile, getProjects, getEducation, getPhotoSrc } from "../services/api";

const defaultProfile = {
  name: "Shubham Marakana",
  designation: "MCA Student | MERN Stack Developer",
  shortIntro:
    "I am an MCA student passionate about building responsive web applications using MongoDB, Express.js, React.js, and Node.js.",
  about:
    "Hello! I am Shubham Marakana, currently pursuing my Master of Computer Applications (MCA). I enjoy learning web technologies and building clean, user-friendly full-stack applications. My main focus is the MERN stack (MongoDB, Express.js, React.js, and Node.js), along with strong fundamentals in HTML, CSS, JavaScript, and database design.",
  photo: "/images/profile.jpg",
  resumeUrl: "#",
  email: "shubham.marakana@example.com",
  phone: "+91 98765 43210",
  location: "Gujarat, India",
  github: "https://github.com/shubhammarakana",
  linkedin: "https://linkedin.com/in/shubhammarakana",
  skills: [
    "HTML",
    "CSS",
    "JavaScript",
    "React.js",
    "Node.js",
    "Express.js",
    "MongoDB",
  ],
};

const defaultProjects = [
  {
    _id: "1",
    name: "Personal Portfolio Builder",
    description:
      "A single-user personal portfolio web application built with the MERN stack to showcase skills, projects, and academic education.",
    technologies: ["React.js", "Node.js", "Express.js", "MongoDB", "Bootstrap 5"],
    githubLink: "https://github.com/shubhammarakana/personal-portfolio-builder",
    liveLink: "http://localhost:5173",
  },
  {
    _id: "2",
    name: "Student Management System",
    description:
      "A beginner-friendly CRUD web application to add, view, update, and delete student academic records and attendance details.",
    technologies: ["MongoDB", "Express.js", "React.js", "Node.js"],
    githubLink: "https://github.com/shubhammarakana/student-management-system",
    liveLink: "",
  },
  {
    _id: "3",
    name: "Simple Task Tracker",
    description:
      "A clean to-do and daily task tracking app allowing users to create tasks, mark them complete, and filter pending work.",
    technologies: ["HTML", "CSS", "JavaScript", "React.js"],
    githubLink: "https://github.com/shubhammarakana/simple-task-tracker",
    liveLink: "https://example.com/task-tracker",
  },
];

const defaultEducation = [
  {
    _id: "1",
    degree: "Master of Computer Applications (MCA)",
    college: "Gujarat Technological University (GTU)",
    startYear: "2024",
    endYear: "2026",
    percentage: "8.5 CGPA",
  },
  {
    _id: "2",
    degree: "Bachelor of Computer Applications (BCA)",
    college: "Saurashtra University",
    startYear: "2021",
    endYear: "2024",
    percentage: "82%",
  },
  {
    _id: "3",
    degree: "Higher Secondary Certificate (12th)",
    college: "Gujarat Secondary and Higher Secondary Education Board",
    startYear: "2020",
    endYear: "2021",
    percentage: "78%",
  },
];

function Home() {

  const [profile, setProfile] = useState(defaultProfile);
  const [projects, setProjects] = useState(defaultProjects);
  const [education, setEducation] = useState(defaultEducation);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchPortfolioData() {
      try {
        setLoading(true);
        setError("");

        const profileData = await getProfile();
        const projectsData = await getProjects();
        const educationData = await getEducation();

        if (profileData) {
          setProfile(profileData);
        }
        if (Array.isArray(projectsData)) {
          setProjects(projectsData);
        }
        if (Array.isArray(educationData)) {
          setEducation(educationData);
        }
      } catch (err) {

        setError(
          "Could not connect to the backend server. Showing default sample data."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchPortfolioData();
  }, []);

  const skills = profile.skills || [];

  return (
    <main>

      {loading && (
        <div className="container text-center py-4">
          <div className="spinner-border text-purple" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2 text-muted mb-0">Loading portfolio data...</p>
        </div>
      )}

      {!loading && error && (
        <div className="container mt-3">
          <div className="alert alert-warning mb-0" role="alert">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {error}
          </div>
        </div>
      )}

      <section id="home" className="hero-section py-5">
        <div className="container py-4">
          <div className="row align-items-center g-4">

            <div className="col-lg-7">
              <span className="badge rounded-pill badge-purple-soft mb-3 px-3 py-2">
                Welcome to My Portfolio
              </span>
              <h1 className="display-5 fw-bold text-dark mb-2">
                Hi, I&apos;m <span className="text-purple">{profile.name}</span>
              </h1>
              <h2 className="h4 text-secondary fw-semibold mb-3">
                {profile.title || profile.designation}
              </h2>
              <p className="lead text-muted mb-4">
                {profile.shortIntro || profile.bio}
              </p>

              <div className="d-flex flex-wrap gap-3 mb-4">
                {profile.resumeUrl && profile.resumeUrl !== "#" ? (
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-purple px-4 py-2"
                    download
                  >
                    <i className="bi bi-download me-2"></i>
                    Download Resume
                  </a>
                ) : (
                  <a href="#about" className="btn btn-purple px-4 py-2">
                    <i className="bi bi-download me-2"></i>
                    Download Resume
                  </a>
                )}
                <a href="#contact" className="btn btn-outline-purple px-4 py-2">
                  <i className="bi bi-envelope me-2"></i>
                  Contact Me
                </a>
              </div>

              <div className="d-flex gap-3">
                {profile.github && (
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noreferrer"
                    className="social-icon-link"
                    aria-label="GitHub"
                  >
                    <i className="bi bi-github"></i>
                  </a>
                )}
                {profile.linkedin && (
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="social-icon-link"
                    aria-label="LinkedIn"
                  >
                    <i className="bi bi-linkedin"></i>
                  </a>
                )}
              </div>
            </div>

            <div className="col-lg-5 text-center">
              <img
                src={getPhotoSrc(profile.photoUrl || profile.photo)}
                alt={profile.name}
                className="profile-photo img-fluid"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="py-5 bg-light">
        <div className="container py-3">
          <div className="text-center mb-4">
            <h2 className="section-title fw-bold">About Me</h2>
            <div className="title-underline mx-auto"></div>
          </div>

          <div className="row justify-content-center">
            <div className="col-lg-9">
              <div className="card portfolio-card p-4">
                <div className="card-body">
                  <p className="text-muted fs-6 mb-4">
                    {profile.bio || profile.about}
                  </p>
                  <div className="row g-3 text-center">
                    <div className="col-md-4">
                      <div className="about-info-box p-3 rounded-3">
                        <i className="bi bi-mortarboard text-purple fs-4"></i>
                        <h6 className="fw-bold mt-2 mb-1">Education</h6>
                        <p className="text-muted small mb-0">MCA Student</p>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="about-info-box p-3 rounded-3">
                        <i className="bi bi-code-slash text-purple fs-4"></i>
                        <h6 className="fw-bold mt-2 mb-1">Focus Area</h6>
                        <p className="text-muted small mb-0">MERN Stack</p>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="about-info-box p-3 rounded-3">
                        <i className="bi bi-geo-alt text-purple fs-4"></i>
                        <h6 className="fw-bold mt-2 mb-1">Location</h6>
                        <p className="text-muted small mb-0">
                          {profile.location || "India"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="skills" className="py-5">
        <div className="container py-3">
          <div className="text-center mb-4">
            <h2 className="section-title fw-bold">My Skills</h2>
            <div className="title-underline mx-auto"></div>
            <p className="text-muted mt-2">
              Technologies and tools I use to build web applications
            </p>
          </div>

          <div className="row g-3 justify-content-center">

            {skills.map((skill, index) => {
              const skillLabel = typeof skill === "string" ? skill : skill.name;
              const skillMeta =
                typeof skill === "object" && skill.category
                  ? `${skill.category} • ${skill.level}`
                  : "";
              return (
                <div className="col-6 col-md-4 col-lg-3" key={skill._id || index}>
                  <div className="card portfolio-card skill-card text-center p-3 h-100">
                    <div className="card-body d-flex flex-column align-items-center justify-content-center">
                      <i className="bi bi-check-circle-fill text-purple fs-4 mb-2"></i>
                      <h6 className="fw-semibold mb-1 text-dark">{skillLabel}</h6>
                      {skillMeta && (
                        <small className="text-muted">{skillMeta}</small>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="projects" className="py-5 bg-light">
        <div className="container py-3">
          <div className="text-center mb-4">
            <h2 className="section-title fw-bold">Projects</h2>
            <div className="title-underline mx-auto"></div>
            <p className="text-muted mt-2">
              Some of the academic and personal projects I have worked on
            </p>
          </div>

          <div className="row g-4">

            {projects.map((project, index) => {
              const projectTitle = project.title || project.name;
              const githubLink = project.githubUrl || project.githubLink;
              const liveLink = project.liveUrl || project.liveLink;
              return (
                <div className="col-md-6 col-lg-4" key={project._id || index}>
                  <div className="card portfolio-card h-100 p-2">
                    {project.imageUrl && (
                      <img
                        src={project.imageUrl}
                        alt={projectTitle}
                        className="card-img-top rounded-3"
                        style={{ height: "160px", objectFit: "cover" }}
                      />
                    )}
                    <div className="card-body d-flex flex-column">
                      <h5 className="card-title fw-bold text-dark mb-2">
                        {projectTitle}
                      </h5>
                      <p className="card-text text-muted small mb-3">
                        {project.description}
                      </p>

                      <div className="mb-3 d-flex flex-wrap gap-2">
                        {(project.technologies || []).map((tech, techIndex) => (
                          <span
                            className="badge rounded-pill badge-purple-soft"
                            key={techIndex}
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="mt-auto d-flex gap-2">
                        {githubLink && (
                          <a
                            href={githubLink}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-sm btn-outline-purple"
                          >
                            <i className="bi bi-github me-1"></i>
                            GitHub
                          </a>
                        )}

                        {liveLink && (
                          <a
                            href={liveLink}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-sm btn-purple"
                          >
                            <i className="bi bi-box-arrow-up-right me-1"></i>
                            Live Demo
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="education" className="py-5">
        <div className="container py-3">
          <div className="text-center mb-4">
            <h2 className="section-title fw-bold">Education</h2>
            <div className="title-underline mx-auto"></div>
            <p className="text-muted mt-2">My academic background</p>
          </div>

          <div className="row justify-content-center g-3">

            {education.map((edu, index) => {
              const institutionName = edu.institution || edu.college;
              const gradeValue = edu.grade || edu.percentage;
              return (
                <div className="col-lg-8" key={edu._id || index}>
                  <div className="card portfolio-card education-card p-3">
                    <div className="card-body d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
                      <div>
                        <h5 className="fw-bold text-dark mb-1">{edu.degree}</h5>
                        <p className="text-muted mb-1">{institutionName}</p>
                        {edu.description && (
                          <p className="text-muted small mb-2">
                            {edu.description}
                          </p>
                        )}
                        {gradeValue && (
                          <span className="badge rounded-pill badge-purple-soft">
                            Score: {gradeValue}
                          </span>
                        )}
                      </div>
                      <div className="text-md-end">
                        <span className="badge bg-purple-solid px-3 py-2">
                          {edu.startYear} - {edu.endYear}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="contact" className="py-5 bg-light">
        <div className="container py-3">
          <div className="text-center mb-4">
            <h2 className="section-title fw-bold">Contact Me</h2>
            <div className="title-underline mx-auto"></div>
            <p className="text-muted mt-2">
              Feel free to reach out for collaboration or opportunities
            </p>
          </div>

          <div className="row g-3 justify-content-center">
            <div className="col-md-4">
              <div className="card portfolio-card text-center p-3 h-100">
                <div className="card-body">
                  <i className="bi bi-envelope-fill text-purple fs-3 mb-2"></i>
                  <h6 className="fw-bold">Email</h6>
                  <p className="text-muted small mb-0">{profile.email}</p>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card portfolio-card text-center p-3 h-100">
                <div className="card-body">
                  <i className="bi bi-telephone-fill text-purple fs-3 mb-2"></i>
                  <h6 className="fw-bold">Phone</h6>
                  <p className="text-muted small mb-0">{profile.phone}</p>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card portfolio-card text-center p-3 h-100">
                <div className="card-body">
                  <i className="bi bi-geo-alt-fill text-purple fs-3 mb-2"></i>
                  <h6 className="fw-bold">Location</h6>
                  <p className="text-muted small mb-0">{profile.location}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center mt-4 d-flex justify-content-center gap-3 flex-wrap">
            {profile.github && (
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline-purple"
              >
                <i className="bi bi-github me-2"></i>
                GitHub Profile
              </a>
            )}
            {profile.linkedin && (
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                className="btn btn-purple"
              >
                <i className="bi bi-linkedin me-2"></i>
                LinkedIn Profile
              </a>
            )}
          </div>
        </div>
      </section>

      <footer className="footer-section py-4 text-center">
        <div className="container">
          <div className="d-flex justify-content-center gap-3 mb-2">
            {profile.github && (
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                className="footer-link"
                aria-label="GitHub"
              >
                <i className="bi bi-github fs-5"></i>
              </a>
            )}
            {profile.linkedin && (
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                className="footer-link"
                aria-label="LinkedIn"
              >
                <i className="bi bi-linkedin fs-5"></i>
              </a>
            )}
          </div>
          <p className="mb-0 small text-muted">
            &copy; {new Date().getFullYear()} {profile.name}. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}

export default Home;
