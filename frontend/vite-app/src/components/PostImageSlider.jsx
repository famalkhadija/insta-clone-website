import { useRef, useState } from "react";

export default function PostImageSlider({ images }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const sliderRef = useRef(null);

  const handleScroll = () => {
    const el = sliderRef.current;
    if (!el) return;
    const index = Math.round(el.scrollLeft / el.clientWidth);
    setActiveIndex(index);
  };

  const goToSlide = (index) => {
    const el = sliderRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="post-slider-wrapper">
      <div
        ref={sliderRef}
        className="post-image-slider"
        onScroll={handleScroll}
      >
        {images.map((imgPath, index) => (
          <div key={index} className="post-slide">
            <img
              src={`http://localhost:7000${imgPath}`}
              alt={`Post slide ${index + 1}`}
              className="post-image"
              loading="lazy"
            />
          </div>
        ))}
      </div>

      {images.length > 1 && (
        <div className="slider-dots">
          {images.map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Slide ${index + 1}`}
              className={`slider-dot ${index === activeIndex ? "active" : ""}`}
              onClick={() => goToSlide(index)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
