import React from "react";
import image1 from '@/assets/img/icon/internet.gif'
import image2 from '@/assets/img/icon/facebook-messenger-click.gif'
import image3 from '@/assets/img/icon/list-is-empty.gif'
import image4 from '@/assets/img/icon/activity.gif'
import image5 from '@/assets/img/icon/warning-blink.gif'
import image6 from '@/assets/img/icon/folder-with-files.gif'
import image7 from '@/assets/img/icon/computer-display.gif'
import image8 from '@/assets/img/icon/settings.gif'
import image9 from '@/assets/img/icon/keyboard.gif'
import LazyLoad from 'react-lazyload';

function Monitoring() {
  return (
    <>
      <section id="monitoring" className="monitoring section">
        <div className="container section-title" data-aos="fade-up">
          <h2>Real Time Monitoring and Analysis</h2>
          <p>Best Activity Monitoring and Productivity Tracking Software</p>
        </div>

        <div className="container">
          <div className="row">
            <div className="col-md-4 block-gap">
              <div className="monitoring-block widget-wrap text-center">
                <div className="monitoring-icon">
                  <LazyLoad once>
                    <img src={image1} alt="" />
                  </LazyLoad>

                </div>
                <div className="text">
                  <h4>Website History</h4>
                  <p>Track all website visits within your organization</p>
                </div>
              </div>
            </div>

            <div className="col-md-4 block-gap">
              <div className="monitoring-block widget-wrap text-center">
                <div className="monitoring-icon">
                  <LazyLoad once>
                    <img
                      src={image2}
                      alt=""
                    />
                  </ LazyLoad >
                </div>
                <div className="text">
                  <h4>Social Media Activity Report</h4>
                  <p>
                    You can track all social media activity of your employee
                    with URL and screenshots
                  </p>
                </div>
              </div>
            </div>

            <div className="col-md-4 block-gap">
              <div className="monitoring-block widget-wrap text-center last-wrap">
                <div className="monitoring-icon">
                  <LazyLoad once>
                    <img src={image3} alt="" />
                  </LazyLoad>
                </div>
                <div className="text">
                  <h4>Time Sheet</h4>
                  <p>
                    Tracks time of your employee with idle time logs and active
                    and productive time analysis
                  </p>
                </div>
              </div>
            </div>

            <div className="col-md-4 block-gap">
              <div className="monitoring-block widget-wrap text-center">
                <div className="monitoring-icon">
                  <LazyLoad once>
                    <img src={image4} alt="" />
                  </LazyLoad>
                </div>
                <div className="text">
                  <h4>Behaviors Analysis</h4>
                  <p>
                    Tracks abusive, malicious and threat-full behavior within
                    your organization
                  </p>
                </div>
              </div>
            </div>

            <div className="col-md-4 block-gap">
              <div className="monitoring-block widget-wrap text-center">
                <div className="monitoring-icon">
                  <LazyLoad once>
                    <img src={image5} alt="" />
                  </LazyLoad>
                </div>
                <div className="text">
                  <h4>Alert Manager</h4>
                  <p>
                    You can manage alerts on typed words, copied text,
                    deleted/copied file, Website visits, Bandwidth usage etc
                  </p>
                </div>
              </div>
            </div>

            <div className="col-md-4 block-gap">
              <div className="monitoring-block widget-wrap text-center last-wrap">
                <div className="monitoring-icon">
                  <LazyLoad once>
                    <img src={image6} alt="" />
                  </LazyLoad>
                </div>
                <div className="text">
                  <h4>USB Storage</h4>
                  <p>
                    Tracks and logs USB Storage inserts (Pen Drive, Hard Disk
                    etc)
                  </p>
                </div>
              </div>
            </div>

            <div className="col-md-4 block-gap">
              <div className="monitoring-block widget-wrap text-center last-block">
                <div className="monitoring-icon">
                  <LazyLoad once>
                    <img src={image7} alt="" />
                  </LazyLoad>
                </div>
                <div className="text">
                  <h4>Screenshot</h4>
                  <p>
                    Fetches screenshot of employee’s computer on define
                    frequency and can be customized
                  </p>
                </div>
              </div>
            </div>

            <div className="col-md-4 block-gap">
              <div className="monitoring-block widget-wrap text-center last-block">
                <div className="monitoring-icon">
                  <LazyLoad once>
                    <img src={image8} alt="" />
                  </LazyLoad>
                </div>
                <div className="text">
                  <h4>Software Usaget</h4>
                  <p>
                    Tracks and records all software usage and employee
                    productivity analysis
                  </p>
                </div>
              </div>
            </div>

            <div className="col-md-4 block-gap">
              <div className="monitoring-block widget-wrap text-center last-wrap last-block">
                <div className="monitoring-icon">
                  <LazyLoad once>
                    <img src={image9} alt="" />
                  </LazyLoad>
                </div>
                <div className="text">
                  <h4>Keyboard Activity</h4>
                  <p>Logs all keystrokes, clipboard operations in real time</p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </section>
    </>
  );
}

export default Monitoring;
