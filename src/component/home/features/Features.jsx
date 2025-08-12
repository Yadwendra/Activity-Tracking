import React from "react";
import featuresImg from '@/assets/img/features.svg'
import LazyLoad from 'react-lazyload';

function Features() {
  return (
    <>
      <section id="features" className="features section">
        <div className="container section-title" data-aos="fade-up">
          <h2>Benefits of Activity Tracking</h2>
        </div>

        <div className="container">
          <div className="row gy-4 justify-content-between">
            <div
              className="features-image col-lg-5 order-lg-2 d-flex align-items-center"
              data-aos="fade-up"
              data-aos-delay="100"
            >
              <LazyLoad once>
                <img
                  src={featuresImg}
                  className="img-fluid"
                  alt=""
                />
              </LazyLoad>
            </div>
            <div className="col-lg-6 d-flex flex-column justify-content-center">
              <div
                className="features-item d-flex ps-0 ps-lg-3 pt-4 pt-lg-0"
                data-aos="fade-up"
                data-aos-delay="200"
              >
                <i className="bi bi-display flex-shrink-0"></i>
                <div>
                  <h4>Monitor</h4>
                  <p>
                    Monitor and record all your employee working on computers
                    anywhere from the world.
                  </p>
                </div>
              </div>

              <div
                className="features-item d-flex mt-5 ps-0 ps-lg-3"
                data-aos="fade-up"
                data-aos-delay="300"
              >
                <i className="bi bi-eye flex-shrink-0"></i>
                <div>
                  <h4>View</h4>
                  <p>View your employee screen anytime, anywhere.</p>
                </div>
              </div>

              <div
                className="features-item d-flex mt-5 ps-0 ps-lg-3"
                data-aos="fade-up"
                data-aos-delay="400"
              >
                <i className="bi bi-crosshair flex-shrink-0"></i>
                <div>
                  <h4>Trace</h4>
                  <p>
                    Trace if your employee is stealing your valuable data or
                    customer leads.
                  </p>
                </div>
              </div>

              <div
                className="features-item d-flex mt-5 ps-0 ps-lg-3"
                data-aos="fade-up"
                data-aos-delay="500"
              >
                <i className="bi bi-stopwatch flex-shrink-0"></i>
                <div>
                  <h4>Productivity Insights</h4>
                  <p>Real-time insights for informed business decisions</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Features;
