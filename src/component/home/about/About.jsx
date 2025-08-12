import React, { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css"; // Import AOS CSS
import image from '@/assets/img/about.jpg'
import LazyLoad from 'react-lazyload';

function About() {
  useEffect(() => {
    AOS.init({
      duration: 1000,
    });
  }, []);

  return (
    <>
      <section id="about" className="about section">
        <div className="container">
          <div className="row gy-4">
            <div
              className="col-lg-6 order-1 order-lg-2"
              data-aos="fade-up"
              data-aos-delay="100"
            >
              <LazyLoad once>
                <img
                  src={image}
                  className="img-fluid"
                  alt=""
                />
              </LazyLoad>
            </div>
            <div
              className="col-lg-6 order-2 order-lg-1 content"
              data-aos="fade-up"
              data-aos-delay="200"
            >
              <h3 className="mb-4">About Activity Tracking</h3>
              <p className="fst-italic">
                Activity Tracking is a subscription based software for Employee
                Monitoring, Workplace Performance, Productivity analysis and
                data theft prevention.
              </p>
              <ul>
                <li>
                  <i className="bi bi-check-circle"></i>
                  <p>Employee Tracking to manage 100% transparency.</p>
                </li>
                <li>
                  <i className="bi bi-check-circle"></i>
                  <p>
                    Increase Efficiency and Productivity by analyzing the
                    working style.
                  </p>
                </li>
                <li>
                  <i className="bi bi-check-circle"></i>
                  <p>
                    Motivates employees to further perform better and boost
                    their productivity and overall working efficiency.
                  </p>
                </li>
                <li>
                  <i className="bi bi-check-circle"></i>
                  <p>
                    New-Age Workplace Analytics & Operations Enablement
                    Platform.
                  </p>
                </li>
                <li>
                  <i className="bi bi-check-circle"></i>
                  <p>Create an Enterprise-Wide Measurement System.</p>
                </li>
                <li>
                  <i className="bi bi-check-circle"></i>
                  <p>
                    Have catered use-case of verticals like tech, e-commerce,
                    travel, call center, publishing, healthcare across India.
                  </p>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default About;
