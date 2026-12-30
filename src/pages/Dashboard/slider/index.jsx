import React, { useEffect, useState } from "react";
import { ArrowCircleLeft, ArrowCircleRight } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { bannerPath, DEFAULT_BANNERS, useDashboardBanners } from "../../../dashboardBanners";

export const HeroSlider = () => {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useDashboardBanners();
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = isError || data?.useDefaults ? DEFAULT_BANNERS : data?.banners || [];
  const count = slides.length;
  const active = count > 0 ? currentSlide % count : 0;

  useEffect(() => {
    if (count < 2) return undefined;
    const timer = setInterval(() => setCurrentSlide((current) => (current + 1) % count), 5000);
    return () => clearInterval(timer);
  }, [count, currentSlide]);

  if (isLoading) {
    return (
      <section className="flex relative justify-center px-4 lg:pb-20">
        <div className="mt-4 w-full bg-gray-100 rounded-lg animate-pulse lg:mt-10 aspect-[16/5]" />
      </section>
    );
  }

  if (count === 0) return null;

  const prevSlide = () => setCurrentSlide((active - 1 + count) % count);
  const nextSlide = () => setCurrentSlide((active + 1) % count);

  return (
    <section className="flex relative justify-center px-4 lg:pb-20">
      <div className="w-full">
        {slides.map((slide, index) => (
          <div key={slide._id} className={`relative w-full mt-4 lg:mt-10 ${index !== active ? "hidden" : ""}`}>
            <div className="overflow-hidden rounded-lg shadow-lg bg-theme-color-1">
              <div className="w-full aspect-[16/5]">
                <img src={slide.imageUrl} alt="" className="object-cover w-full h-full" />
              </div>

              {slide.buttonText && slide.buttonLink ? (
                <div className="px-4 py-3 text-white md:p-6 lg:p-8">
                  <button
                    onClick={() => navigate(bannerPath(slide.buttonLink))}
                    className="px-1 py-px text-black bg-white rounded transition-colors md:py-2 md:px-4 hover:bg-opacity-90"
                  >
                    {slide.buttonText}
                  </button>
                </div>
              ) : (
                <div className="h-3 md:h-4" />
              )}
            </div>
          </div>
        ))}

        {count > 1 && (
          <div className="flex absolute -bottom-5 left-1/2 p-1 space-x-2 bg-white rounded-full -translate-x-1/2 lg:bottom-4">
            {slides.map((slide, index) => (
              <div
                key={slide._id}
                className={`cursor-pointer ${index === active ? "bg-theme-color-1 w-5 h-3 rounded-full" : "bg-gray-400 w-3 h-3 rounded-full"}`}
                onClick={() => setCurrentSlide(index)}
              ></div>
            ))}
          </div>
        )}

        {count > 1 && (
          <>
            <div className="hidden absolute left-4 top-1/2 text-white -translate-y-1/2 cursor-pointer lg:block">
              <span className="material-icons" onClick={prevSlide} style={{ fontSize: "40px", lineHeight: "40px" }}>
                <ArrowCircleLeft sx={{ fontSize: "40px" }} className="text-white/70 hover:text-white" />
              </span>
            </div>
            <div className="hidden absolute right-4 top-1/2 text-white -translate-y-1/2 cursor-pointer lg:block">
              <span className="material-icons" onClick={nextSlide} style={{ fontSize: "40px", lineHeight: "40px" }}>
                <ArrowCircleRight sx={{ fontSize: "40px" }} className="text-white/70 hover:text-white" />
              </span>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
