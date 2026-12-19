import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import Hero from '../sections/Hero.jsx';
import Doctors from '../sections/Doctors.jsx';
import Services from '../sections/Services.jsx';
import Rates from '../sections/Rates.jsx';
import Online from '../sections/Online.jsx';
import Book from '../sections/Book.jsx';
import Contact from '../sections/Contact.jsx';
import { useMedia } from '../hooks.js';

const SECTIONS = { doctors: Doctors, services: Services, rates: Rates, online: Online, book: Book, contact: Contact };

// Desktop (1024px and up): each section is its own page.
// Mobile and tablet: one scrolling page; the nav scrolls to the section.
export default function PublicSite() {
  const desktop = useMedia('(min-width: 1024px)');
  const page = useLocation().pathname.replace(/^\//, '');
  const Page = SECTIONS[page];

  useEffect(() => {
    if (desktop || !Page) window.scrollTo(0, 0);
    else document.getElementById(page)?.scrollIntoView({ behavior: 'smooth' });
  }, [page, desktop]);

  return (
    <>
      <Header />
      <main>
        {desktop
          ? (Page ? <Page /> : <Hero />)
          : <><Hero />{Object.entries(SECTIONS).map(([k, S]) => <S key={k} />)}</>}
      </main>
      <Footer />
    </>
  );
}
