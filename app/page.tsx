import About from './components/About/About';
import Tools from './components/Tools/Tools';
import Contact from './components/Contact/Contact';
import Certificates from './components/Certificates/Certificates';
import Experience from './components/Experience/Experience';
import Education from './components/Education/Education';
import Header from './components/Header/Header';
import Services from './components/Services/Services';
import Work from './components/Work/Work';
import JsonLd from './components/ui/JsonLd';
import { homeStructuredData } from './lib/schema';
import ScrollReset from './components/Home/ScrollReset';
import WritingTeaser from './components/Blog/WritingTeaser';

export default function Home() {
    return (
        <main id="main-content" tabIndex={-1}>
            <JsonLd data={homeStructuredData()} />
            <ScrollReset />
            <Header />
            <About />
            <Work />
            <Experience />
            <Education />
            <Tools />
            <Services />
            <Certificates />
            <WritingTeaser />
            <Contact />
        </main>
    );
}
