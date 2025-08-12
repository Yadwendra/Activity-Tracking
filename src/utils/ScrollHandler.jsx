import React, { useEffect, useState } from "react";
import { FaArrowUp } from "react-icons/fa";

export const TopScrollButton = () => {
  const [scrollBody, setScrollBody] = useState();

  useEffect(() => {
    const handleScroll = () => {
      setScrollBody(window.scrollY >= 90);
    };
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };
  return (
    <>
      {scrollBody && (
        <FaArrowUp
          style={{
            position: "fixed",
            bottom: "7px",
            right: "40px",
            backgroundColor: "#5846f9",
            color: "white",
            width: "35px",
            height: "35px",
            fontSize: "12px",
            padding: "10px",
            cursor: "pointer",
            borderRadius: "50%",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
          }}
          onClick={scrollToTop}
        />
      )}
    </>
  );
};
