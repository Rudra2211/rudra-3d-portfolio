import { motion } from "framer-motion";

import { SectionWrapper } from "../../hoc";
import { config } from "../../constants/config";
import { Header } from "../atoms/Header";
import { fadeIn } from "../../utils/motion";
import TechBalls from "../canvas/TechBalls";

// The first screen of this section is left open: Naresh Khatri's 3D keyboard flies to the
// centre here. Below it, ladunjexa's floating tech balls.
const Skills = () => (
  <>
    {/* first screen left open for the keyboard, which carries its own "Explore my skills" title */}
    <div className="h-[82vh]" aria-hidden />
    <Header useMotion={true} {...config.sections.skills} />
    <motion.p variants={fadeIn("", "", 0.1, 1)} className="text-secondary mt-3 text-[17px]">
      {config.sections.skills.content}
    </motion.p>
    <TechBalls />
  </>
);

export default SectionWrapper(Skills, "skills");
