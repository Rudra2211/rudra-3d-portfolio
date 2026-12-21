import { motion } from "framer-motion";

import { styles } from "../../constants/styles";
import { config } from "../../constants/config";
import { slideInFromTop } from "../../utils/motion";

// Layout from ladunjexa/adrianhajdin's hero; black-hole video from sanidhyy's space-portfolio.
// The spinning 3D keyboard (Naresh Khatri) sits on the right, rendered by the fixed scene.
const Hero = () => {
  return (
    <section id="top" className="relative mx-auto h-screen w-full overflow-hidden">
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute left-0 top-[-340px] -z-10 h-full w-full rotate-180 object-cover opacity-90"
      >
        <source src={`${import.meta.env.BASE_URL}space/blackhole.webm`} type="video/webm" />
      </video>
      <div className={`absolute inset-0 top-[120px] mx-auto max-w-7xl ${styles.paddingX} flex flex-row items-start gap-5`}>
        <div className="mt-5 flex flex-col items-center justify-center">
          <div className="h-5 w-5 rounded-full bg-[#915EFF]" />
          <div className="violet-gradient h-40 w-1 sm:h-80" />
        </div>

        <div className="max-w-[640px]">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={slideInFromTop}
            className="Welcome-box border border-[#7042f88b] px-[10px] py-[6px] opacity-[0.9]"
          >
            <span className="mr-2 text-[#b49bff]">✦</span>
            <span className="Welcome-text text-[13px]">CS Student · Developer · 3D Builder</span>
          </motion.div>
          <h1 className={`${styles.heroHeadText} text-white`}>
            Hi, I'm <span className="text-[#915EFF]">{config.hero.name}</span>
          </h1>
          <p className={`${styles.heroSubText} text-white-100 mt-2`}>
            {config.hero.p[0]} <br className="hidden sm:block" />
            {config.hero.p[1]}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a href="#work" className="button-primary rounded-lg px-6 py-3 text-white">
              See my work
            </a>
            <a href="#contact" className="rounded-lg border border-[#7042f88b] px-6 py-3 text-white hover:bg-white/5">
              Get in touch
            </a>
          </div>
        </div>
      </div>

      <div className="xs:bottom-10 absolute bottom-32 flex w-full items-center justify-center">
        <a href="#about" aria-label="Scroll down">
          <div className="border-secondary flex h-[64px] w-[35px] items-start justify-center rounded-3xl border-4 p-2">
            <motion.div
              animate={{ y: [0, 24, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, repeatType: "loop" }}
              className="bg-secondary mb-1 h-3 w-3 rounded-full"
            />
          </div>
        </a>
      </div>
    </section>
  );
};

export default Hero;
