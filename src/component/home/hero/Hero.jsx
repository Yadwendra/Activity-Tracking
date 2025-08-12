import React from "react";
import image from "@/assets/img/hero-img.png";
import LazyLoad from 'react-lazyload';
function Hero() {
  return (
    <>
      <section id="hero" className="hero section accent-background">
        <div className="container">
          <div className="row gy-3 justify-content-center">
            <div className="col-lg-6 order-2 order-lg-1 d-flex flex-column justify-content-center">
              <h1>Activity Monitoring and Productivity Tracking Solution</h1>
              <p>
                Monitor employees with Productivity and behavior analysis and
                Data Protection and Peace of Mind
              </p>
            </div>
            <div className="col-lg-5 offset-lg-1 order-1 order-lg-2 hero-img">
              <LazyLoad threshold={0.95}>
                <img src={image} className="img-fluid animated" alt="" />
              </LazyLoad>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Hero;
