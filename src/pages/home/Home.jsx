import { lazy, Suspense } from 'react'
import Header from "@/layout/header/Header";


// import Monitoring from "../pages/monitoring/Monitoring";
const Monitoring = lazy(() => import("@/component/home/monitoring/Monitoring"));
const About = lazy(() => import("@/component/home/about/About"));
const Service = lazy(() => import("@/component/home/service/Service"));
const Client = lazy(() => import("@/component/home/client/Client"));
const Features = lazy(() => import("@/component/home/features/Features"));
const Testimonial = lazy(() => import("@/component/home/testimonial/Testimonial"));
const Frequently = lazy(() => import("@/component/home/frequently/Frequently"));
const Contact = lazy(() => import("@/component/home/contact/Contact"));
import Footer from "@/layout/footer/Footer";
import Loader from "@/utils/loader/Loader";
import Hero from '@/component/home/hero/Hero';


const Home = () => {
  return (
    <>
      <Header />
      <Hero />

      {/* <Monitoring /> */}
      <Suspense fallback={<Loader />}>
        <Monitoring />
        <About />
        <Service />
        <Client />
        <Features />
        <Testimonial />
        <Frequently />
        <Contact />
      </Suspense>
      <Footer />
    </>
  )
}

export default Home