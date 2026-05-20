import './Team.css';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

import maheshImg from '/team_mahesh.png';
import sumanthImg from '/team_sumanth.png';
import srinivasImg from '/team_srinivas.png';
import rajagopiiImg from '/team_raja.png';

const team = [
  {
    name: "Mahesh Madduluri",
    role: "Full Stack Developer & Data Engineer",
    linkedin: "https://www.linkedin.com/in/mahesh-madduluri-8b0149317/",
    bio: "Data Engineer specializing in Apache Spark, Databricks, Delta Lake, and AWS S3. Expert in designing medallion architecture pipelines, streaming ingestion systems, and full-stack web development.",
    image: maheshImg
  },
  {
    name: "Sumanth Madduluri",
    role: "Full-Stack Developer & Data Engineer",
    linkedin: "https://www.linkedin.com/in/sumanth-madduluri-a30b8b24b/",
    bio: "Freelance Full-Stack Developer with deep expertise in front-end and back-end technologies. Skilled in digital marketing, brand strategy, client relations, and business development.",
    image: sumanthImg
  },
  {
    name: "Kammineni Srinivas",
    role: "Java Full Stack Developer",
    linkedin: "https://www.linkedin.com/in/kamminenisrinivas/",
    bio: "Java Full Stack Developer with 2+ years of experience building scalable backend systems and intuitive frontend apps in AdTech and SaaS using Spring Boot, MySQL, Vue.js, and AWS.",
    image: srinivasImg
  },
  {
    name: "Raja Gopi Koilakuntla",
    role: "Finance Consultant",
    linkedin: "https://www.linkedin.com/in/raja-gopi-koilakunta-68a823218/",
    bio: "Seasoned Finance professional with a strong foundation in Financial Planning & Analysis, financial reporting, strategic planning, and enterprise-level budgeting and forecasting.",
    image: rajagopiiImg
  }
];

const getFloatParams = (i: number) => ({
  yAmp: 5 + (i % 3) * 1.5,
  yOff: 3 + (i % 3),
  rotAmp: 0.3 + (i % 4) * 0.2,
  yDur: 5 + (i % 3) * 0.8,
  rotDur: 6 + (i % 4) * 0.5,
});

export default function Team() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 810);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <section id="team" className="team section-padding">
      <div className="container">
        <div className="section-header">
          <h2 className="display-xl">Meet the Team</h2>
          <p className="subhead">The engineers, designers, and strategists behind Infin8 Labs.</p>
        </div>

        <div className="team-grid">
          {team.map((member, index) => {
            const fp = getFloatParams(index);
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <motion.div
                  className="team-card"
                  drag={!isMobile}
                  dragConstraints={{ top: -20, bottom: 20, left: -20, right: 20 }}
                  dragElastic={0.15}
                  dragTransition={{ bounceStiffness: 200, bounceDamping: 15 }}
                  whileHover={{ scale: 1.03, transition: { type: "spring", stiffness: 300, damping: 20 } }}
                  whileDrag={{ scale: 1.05, boxShadow: "0 20px 60px rgba(0,0,0,0.35)", transition: { type: "spring" } }}
                  animate={{
                    y: [0, -fp.yAmp, 0, fp.yOff, 0],
                    rotate: [0, fp.rotAmp, 0, -fp.rotAmp, 0],
                  }}
                  transition={{
                    y: { duration: fp.yDur, repeat: Infinity, ease: "easeInOut" },
                    rotate: { duration: fp.rotDur, repeat: Infinity, ease: "easeInOut" },
                  }}
                  style={{ cursor: 'grab' }}
                >
                  <div className="team-card-inner">
                    <div className="team-image">
                      <img src={member.image} alt={member.name} />
                    </div>
                    <div className="team-info">
                      <h3 className="headline">{member.name}</h3>
                      <span className="caption team-role">{member.role}</span>
                      <p className="body-sm">{member.bio}</p>
                      <a href={member.linkedin} target="_blank" rel="noreferrer" className="linkedin-link">
                        LinkedIn Profile ↗
                      </a>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
