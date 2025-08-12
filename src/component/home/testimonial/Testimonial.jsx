import React from "react";
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";
import "./testimonial.css";
import testimonial1 from '@/assets/img/testimonials/testimonials-1.jpg'
import testimonial2 from '@/assets/img/testimonials/testimonials-2.jpg'
import testimonial3 from '@/assets/img/testimonials/testimonials-3.jpg'
import testimonial4 from '@/assets/img/testimonials/testimonials-4.jpg'
import testimonial5 from '@/assets/img/testimonials/testimonials-5.jpg'
import LazyLoad from 'react-lazyload';


function Testimonial() {
  const responsive = {
    superLargeDesktop: {
      breakpoint: { max: 4000, min: 3000 },
      items: 5,
    },
    desktop: {
      breakpoint: { max: 3000, min: 1024 },
      items: 3,
    },
    tablet: {
      breakpoint: { max: 1024, min: 464 },
      items: 2,
    },
    mobile: {
      breakpoint: { max: 464, min: 0 },
      items: 1,
    },
  };

  return (
    <>
      <section
        id="testimonials"
        className="testimonials section light-background"
      >
        <div className="container section-title" data-aos="fade-up">
          <h2>Testimonials</h2>
          <p>
            Necessitatibus eius consequatur ex aliquid fuga eum quidem sint
            consectetur velit
          </p>
        </div>

        <div className="container" data-aos="fade-up" data-aos-delay="100">
          <Carousel
            responsive={responsive}
            showDots={true}
            arrows={false}
            infinite={true}
            autoPlay={true}
          >
            <div className="testimonial-item">
              <p>
                <i className="bi bi-quote quote-icon-left"></i>
                Export tempor illum tamen malis malis eram quae irure esse
                labore quem cillum quid malis quorum velit.
                <i className="bi bi-quote quote-icon-right"></i>
              </p>
              <LazyLoad once>
                <img
                  src={testimonial1}
                  className="testimonial-img"
                  alt="Testimonial 1"
                />
              </LazyLoad>
              <h3>Saul Goodman</h3>
              <h4>Ceo &amp; Founder</h4>
            </div>

            <div className="testimonial-item">
              <p>
                <i className="bi bi-quote quote-icon-left"></i>
                Export tempor illum tamen malis malis eram quae irure esse
                labore quem cillum quid malis quorum velit.
                <i className="bi bi-quote quote-icon-right"></i>
              </p>
              <LazyLoad once>
                <img
                  src={testimonial2}
                  className="testimonial-img"
                  alt="Testimonial 2"
                />
              </LazyLoad>
              <h3>Sara Wilsson</h3>
              <h4>Designer</h4>
            </div>

            <div className="testimonial-item">
              <p>
                <i className="bi bi-quote quote-icon-left"></i>
                Export tempor illum tamen malis malis eram quae irure esse
                labore quem cillum quid malis quorum velit.
                <i className="bi bi-quote quote-icon-right"></i>
              </p>
              <LazyLoad once>
                <img
                  src={testimonial3}
                  className="testimonial-img"
                  alt="Testimonial 3"
                />
              </LazyLoad>
              <h3>Jena Karlis</h3>
              <h4>Store Owner</h4>
            </div>

            <div className="testimonial-item">
              <p>
                <i className="bi bi-quote quote-icon-left"></i>
                Export tempor illum tamen malis malis eram quae irure esse
                labore quem cillum quid malis quorum velit.
                <i className="bi bi-quote quote-icon-right"></i>
              </p>
              <LazyLoad once>
                <img
                  src={testimonial4}
                  className="testimonial-img"
                  alt="Testimonial 4"
                />
              </LazyLoad>
              <h3>Matt Brandon</h3>
              <h4>Freelancer</h4>
            </div>

            <div className="testimonial-item">
              <p>
                <i className="bi bi-quote quote-icon-left"></i>
                Export tempor illum tamen malis malis eram quae irure esse
                labore quem cillum quid malis quorum velit.
                <i className="bi bi-quote quote-icon-right"></i>
              </p>
              <LazyLoad once>
                <img
                  src={testimonial5}
                  className="testimonial-img"
                  alt="Testimonial 5"
                />
              </LazyLoad>
              <h3>John Larson</h3>
              <h4>Entrepreneur</h4>
            </div>
          </Carousel>
        </div>
      </section>
    </>
  );
}

export default Testimonial;
