'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type LanguageCode = 'BS' | 'HR' | 'SRB' | 'CG' | 'MKD' | 'SLO' | 'ENG';

const STORAGE_KEY = 'balkan-events-language';

const translations = {
  BS: {
    chooseLanguage: 'Izaberi jezik', login: 'Prijava', logout: 'Odjava',
    home: 'Početna', search: 'Pretraga', cities: 'Gradovi', categories: 'Kategorije',
    events: 'Događaji', support: 'Podrška', refund: 'Povrat novca',
    privacy: 'Privatnost', terms: 'Uslovi korištenja', becomeOrganizer: 'Postani organizator',
    searchPrompt: 'Gdje idemo večeras?', featured: 'IZDVOJENO', from: 'od',
    traveling: 'Putuješ na događaj?', esim: 'Uzmi BAYA eSIM prije puta.',
    popular: 'Popularno', exploreCategories: 'Kategorije', exploreCities: 'Gradovi',
    popularDescription: 'Odaberi svoj sljedeći nezaboravan izlazak.',
    categoryDescription: 'Šta te pokreće?', cityDescription: 'Izaberi grad i otkrij događaje.',
    viewEvents: 'Pogledaj događaje', discoverEvents: 'Otkrij događaje',
    noEvents: 'Trenutno nema objavljenih događaja.',
    findEvent: 'Pronađi svoj događaj', searchByNameCity: 'Pretraži događaje po nazivu i gradu.',
    whatLookingFor: 'Šta tražiš?', eventArtist: 'Događaj, izvođač...',
    whichCity: 'U kojem gradu?', enterCity: 'Unesi grad...', searchButton: 'Pretraži',
    results: 'Rezultati', loading: 'Učitavanje...', noResults: 'Nema događaja',
    tryAnotherSearch: 'Pokušaj drugu pretragu ili grad.',
    loginTitle: 'Prijava', welcomeBack: 'Dobrodošao nazad',
    email: 'Email', password: 'Lozinka', signIn: 'Prijavi se',
    noAccount: 'Nemaš račun?', register: 'Registruj se',
    registerTitle: 'Registracija', createAccount: 'Kreiraj račun i otkrij događaje',
    fullName: 'Ime i prezime', createAccountButton: 'Registruj se',
    alreadyAccount: 'Već imaš račun? Prijavi se',
    event: 'Događaj', tickets: 'Ulaznice', available: 'dostupno', noTickets: 'Nema dostupnih ulaznica.', buyTicket: 'Kupi ulaznicu', orderError: 'Greška', createOrderError: 'Greška pri kreiranju narudžbe', profile: 'Moj profil', openMenu: 'Otvori meni', closeMenu: 'Zatvori meni', performers: 'Izvođači',
    video: 'Video', sponsors: 'Sponzori', share: 'PODIJELI',
    seatMap: 'Provjeri mapu sjedišta', backToEvents: 'Nazad na događaje',
    skipContent: 'Preskoči na sadržaj',
  },
  HR: {
    chooseLanguage: 'Odaberi jezik', login: 'Prijava', logout: 'Odjava',
    home: 'Početna', search: 'Pretraživanje', cities: 'Gradovi', categories: 'Kategorije',
    events: 'Događaji', support: 'Podrška', refund: 'Povrat novca',
    privacy: 'Privatnost', terms: 'Uvjeti korištenja', becomeOrganizer: 'Postani organizator',
    searchPrompt: 'Kamo idemo večeras?', featured: 'ISTAKNUTO', from: 'od',
    traveling: 'Putuješ na događaj?', esim: 'Nabavi BAYA eSIM prije puta.',
    popular: 'Popularno', exploreCategories: 'Kategorije', exploreCities: 'Gradovi',
    popularDescription: 'Odaberi svoj sljedeći nezaboravan izlazak.',
    categoryDescription: 'Što te pokreće?', cityDescription: 'Odaberi grad i otkrij događaje.',
    viewEvents: 'Pogledaj događaje', discoverEvents: 'Otkrij događaje',
    noEvents: 'Trenutačno nema objavljenih događaja.',
    findEvent: 'Pronađi svoj događaj', searchByNameCity: 'Pretraži događaje prema nazivu i gradu.',
    whatLookingFor: 'Što tražiš?', eventArtist: 'Događaj, izvođač...',
    whichCity: 'U kojem gradu?', enterCity: 'Unesi grad...', searchButton: 'Pretraži',
    results: 'Rezultati', loading: 'Učitavanje...', noResults: 'Nema događaja',
    tryAnotherSearch: 'Pokušaj s drugom pretragom ili gradom.',
    loginTitle: 'Prijava', welcomeBack: 'Dobro došao natrag',
    email: 'E-pošta', password: 'Lozinka', signIn: 'Prijavi se',
    noAccount: 'Nemaš račun?', register: 'Registriraj se',
    registerTitle: 'Registracija', createAccount: 'Kreiraj račun i otkrij događaje',
    fullName: 'Ime i prezime', createAccountButton: 'Registriraj se',
    alreadyAccount: 'Već imaš račun? Prijavi se',
    event: 'Događaj', tickets: 'Ulaznice', available: 'dostupno', noTickets: 'Nema dostupnih ulaznica.', buyTicket: 'Kupi ulaznicu', orderError: 'Pogreška', createOrderError: 'Pogreška pri izradi narudžbe', profile: 'Moj profil', openMenu: 'Otvori izbornik', closeMenu: 'Zatvori izbornik', performers: 'Izvođači',
    video: 'Video', sponsors: 'Sponzori', share: 'PODIJELI',
    seatMap: 'Provjeri kartu sjedenja', backToEvents: 'Natrag na događaje',
    skipContent: 'Preskoči na sadržaj',
  },
  SRB: {
    chooseLanguage: 'Izaberi jezik', login: 'Prijava', logout: 'Odjava',
    home: 'Početna', search: 'Pretraga', cities: 'Gradovi', categories: 'Kategorije',
    events: 'Događaji', support: 'Podrška', refund: 'Povraćaj novca',
    privacy: 'Privatnost', terms: 'Uslovi korišćenja', becomeOrganizer: 'Postani organizator',
    searchPrompt: 'Gde idemo večeras?', featured: 'ISTAKNUTO', from: 'od',
    traveling: 'Putuješ na događaj?', esim: 'Uzmi BAYA eSIM pre puta.',
    popular: 'Popularno', exploreCategories: 'Kategorije', exploreCities: 'Gradovi',
    popularDescription: 'Izaberi svoj sledeći nezaboravan izlazak.',
    categoryDescription: 'Šta te pokreće?', cityDescription: 'Izaberi grad i otkrij događaje.',
    viewEvents: 'Pogledaj događaje', discoverEvents: 'Otkrij događaje',
    noEvents: 'Trenutno nema objavljenih događaja.',
    findEvent: 'Pronađi svoj događaj', searchByNameCity: 'Pretraži događaje po nazivu i gradu.',
    whatLookingFor: 'Šta tražiš?', eventArtist: 'Događaj, izvođač...',
    whichCity: 'U kom gradu?', enterCity: 'Unesi grad...', searchButton: 'Pretraži',
    results: 'Rezultati', loading: 'Učitavanje...', noResults: 'Nema događaja',
    tryAnotherSearch: 'Pokušaj drugu pretragu ili grad.',
    loginTitle: 'Prijava', welcomeBack: 'Dobro došao nazad',
    email: 'Email', password: 'Lozinka', signIn: 'Prijavi se',
    noAccount: 'Nemaš nalog?', register: 'Registruj se',
    registerTitle: 'Registracija', createAccount: 'Kreiraj nalog i otkrij događaje',
    fullName: 'Ime i prezime', createAccountButton: 'Registruj se',
    alreadyAccount: 'Već imaš nalog? Prijavi se',
    event: 'Događaj', tickets: 'Ulaznice', available: 'dostupno', noTickets: 'Nema dostupnih ulaznica.', buyTicket: 'Kupi kartu', orderError: 'Greška', createOrderError: 'Greška pri kreiranju porudžbine', profile: 'Moj profil', openMenu: 'Otvori meni', closeMenu: 'Zatvori meni', performers: 'Izvođači',
    video: 'Video', sponsors: 'Sponzori', share: 'PODELI',
    seatMap: 'Proveri mapu sedišta', backToEvents: 'Nazad na događaje',
    skipContent: 'Preskoči na sadržaj',
  },
  CG: {
    chooseLanguage: 'Izaberi jezik', login: 'Prijava', logout: 'Odjava',
    home: 'Početna', search: 'Pretraga', cities: 'Gradovi', categories: 'Kategorije',
    events: 'Događaji', support: 'Podrška', refund: 'Povraćaj novca',
    privacy: 'Privatnost', terms: 'Uslovi korišćenja', becomeOrganizer: 'Postani organizator',
    searchPrompt: 'Đe idemo večeras?', featured: 'ISTAKNUTO', from: 'od',
    traveling: 'Putuješ na događaj?', esim: 'Uzmi BAYA eSIM prije puta.',
    popular: 'Popularno', exploreCategories: 'Kategorije', exploreCities: 'Gradovi',
    popularDescription: 'Odaberi svoj sljedeći nezaboravan izlazak.',
    categoryDescription: 'Što te pokreće?', cityDescription: 'Izaberi grad i otkrij događaje.',
    viewEvents: 'Pogledaj događaje', discoverEvents: 'Otkrij događaje',
    noEvents: 'Trenutno nema objavljenih događaja.',
    findEvent: 'Pronađi svoj događaj', searchByNameCity: 'Pretraži događaje po nazivu i gradu.',
    whatLookingFor: 'Što tražiš?', eventArtist: 'Događaj, izvođač...',
    whichCity: 'U kojem gradu?', enterCity: 'Unesi grad...', searchButton: 'Pretraži',
    results: 'Rezultati', loading: 'Učitavanje...', noResults: 'Nema događaja',
    tryAnotherSearch: 'Pokušaj drugu pretragu ili grad.',
    loginTitle: 'Prijava', welcomeBack: 'Dobro došao nazad',
    email: 'Email', password: 'Lozinka', signIn: 'Prijavi se',
    noAccount: 'Nemaš račun?', register: 'Registruj se',
    registerTitle: 'Registracija', createAccount: 'Kreiraj račun i otkrij događaje',
    fullName: 'Ime i prezime', createAccountButton: 'Registruj se',
    alreadyAccount: 'Već imaš račun? Prijavi se',
    event: 'Događaj', tickets: 'Ulaznice', available: 'dostupno', noTickets: 'Nema dostupnih ulaznica.', buyTicket: 'Kupi ulaznicu', orderError: 'Greška', createOrderError: 'Greška pri kreiranju narudžbe', profile: 'Moj profil', openMenu: 'Otvori meni', closeMenu: 'Zatvori meni', performers: 'Izvođači',
    video: 'Video', sponsors: 'Sponzori', share: 'PODIJELI',
    seatMap: 'Provjeri mapu sjedišta', backToEvents: 'Nazad na događaje',
    skipContent: 'Preskoči na sadržaj',
  },
  MKD: {
    chooseLanguage: 'Избери јазик', login: 'Најава', logout: 'Одјава',
    home: 'Почетна', search: 'Пребарување', cities: 'Градови', categories: 'Категории',
    events: 'Настани', support: 'Поддршка', refund: 'Поврат на пари',
    privacy: 'Приватност', terms: 'Услови за користење', becomeOrganizer: 'Стани организатор',
    searchPrompt: 'Каде одиме вечерва?', featured: 'ИЗДВОЕНО', from: 'од',
    traveling: 'Патуваш на настан?', esim: 'Земи BAYA eSIM пред патувањето.',
    popular: 'Популарно', exploreCategories: 'Категории', exploreCities: 'Градови',
    popularDescription: 'Избери го следното незаборавно излегување.',
    categoryDescription: 'Што те придвижува?', cityDescription: 'Избери град и откриј настани.',
    viewEvents: 'Погледни настани', discoverEvents: 'Откриј настани',
    noEvents: 'Во моментов нема објавени настани.',
    findEvent: 'Пронајди настан', searchByNameCity: 'Пребарај настани според име и град.',
    whatLookingFor: 'Што бараш?', eventArtist: 'Настан, изведувач...',
    whichCity: 'Во кој град?', enterCity: 'Внеси град...', searchButton: 'Пребарај',
    results: 'Резултати', loading: 'Се вчитува...', noResults: 'Нема настани',
    tryAnotherSearch: 'Обиди се со друго пребарување или град.',
    loginTitle: 'Најава', welcomeBack: 'Добредојде назад',
    email: 'Е-пошта', password: 'Лозинка', signIn: 'Најави се',
    noAccount: 'Немаш сметка?', register: 'Регистрирај се',
    registerTitle: 'Регистрација', createAccount: 'Креирај сметка и откриј настани',
    fullName: 'Име и презиме', createAccountButton: 'Регистрирај се',
    alreadyAccount: 'Веќе имаш сметка? Најави се',
    event: 'Настан', tickets: 'Билети', available: 'достапно', noTickets: 'Нема достапни билети.', buyTicket: 'Купи билет', orderError: 'Грешка', createOrderError: 'Грешка при креирање на нарачката', profile: 'Мој профил', openMenu: 'Отвори мени', closeMenu: 'Затвори мени', performers: 'Изведувачи',
    video: 'Видео', sponsors: 'Спонзори', share: 'СПОДЕЛИ',
    seatMap: 'Провери ја мапата на седишта', backToEvents: 'Назад кон настаните',
    skipContent: 'Прескокни до содржината',
  },
  SLO: {
    chooseLanguage: 'Izberi jezik', login: 'Prijava', logout: 'Odjava',
    home: 'Domov', search: 'Iskanje', cities: 'Mesta', categories: 'Kategorije',
    events: 'Dogodki', support: 'Podpora', refund: 'Vračilo denarja',
    privacy: 'Zasebnost', terms: 'Pogoji uporabe', becomeOrganizer: 'Postani organizator',
    searchPrompt: 'Kam gremo nocoj?', featured: 'IZPOSTAVLJENO', from: 'od',
    traveling: 'Potuješ na dogodek?', esim: 'Pred potjo pridobi BAYA eSIM.',
    popular: 'Priljubljeno', exploreCategories: 'Kategorije', exploreCities: 'Mesta',
    popularDescription: 'Izberi svoj naslednji nepozaben večer.',
    categoryDescription: 'Kaj te navdušuje?', cityDescription: 'Izberi mesto in odkrij dogodke.',
    viewEvents: 'Oglej si dogodke', discoverEvents: 'Odkrij dogodke',
    noEvents: 'Trenutno ni objavljenih dogodkov.',
    findEvent: 'Poišči dogodek', searchByNameCity: 'Išči dogodke po imenu in mestu.',
    whatLookingFor: 'Kaj iščeš?', eventArtist: 'Dogodek, izvajalec...',
    whichCity: 'V katerem mestu?', enterCity: 'Vnesi mesto...', searchButton: 'Išči',
    results: 'Rezultati', loading: 'Nalaganje...', noResults: 'Ni dogodkov',
    tryAnotherSearch: 'Poskusi z drugim iskanjem ali mestom.',
    loginTitle: 'Prijava', welcomeBack: 'Dobrodošel nazaj',
    email: 'E-pošta', password: 'Geslo', signIn: 'Prijavi se',
    noAccount: 'Nimaš računa?', register: 'Registracija',
    registerTitle: 'Registracija', createAccount: 'Ustvari račun in odkrij dogodke',
    fullName: 'Ime in priimek', createAccountButton: 'Registriraj se',
    alreadyAccount: 'Že imaš račun? Prijavi se',
    event: 'Dogodek', tickets: 'Vstopnice', available: 'na voljo', noTickets: 'Vstopnice trenutno niso na voljo.', buyTicket: 'Kupi vstopnico', orderError: 'Napaka', createOrderError: 'Napaka pri ustvarjanju naročila', profile: 'Moj profil', openMenu: 'Odpri meni', closeMenu: 'Zapri meni', performers: 'Nastopajoči',
    video: 'Video', sponsors: 'Sponzorji', share: 'DELI',
    seatMap: 'Preveri razpored sedežev', backToEvents: 'Nazaj na dogodke',
    skipContent: 'Preskoči na vsebino',
  },
  ENG: {
    chooseLanguage: 'Choose language', login: 'Log in', logout: 'Log out',
    home: 'Home', search: 'Search', cities: 'Cities', categories: 'Categories',
    events: 'Events', support: 'Support', refund: 'Refunds',
    privacy: 'Privacy', terms: 'Terms of use', becomeOrganizer: 'Become an organizer',
    searchPrompt: 'Where are we going tonight?', featured: 'FEATURED', from: 'from',
    traveling: 'Travelling to an event?', esim: 'Get BAYA eSIM before your trip.',
    popular: 'Popular', exploreCategories: 'Categories', exploreCities: 'Cities',
    popularDescription: 'Choose your next unforgettable night out.',
    categoryDescription: 'What moves you?', cityDescription: 'Choose a city and discover events.',
    viewEvents: 'View events', discoverEvents: 'Discover events',
    noEvents: 'There are no published events at the moment.',
    findEvent: 'Find your event', searchByNameCity: 'Search events by name and city.',
    whatLookingFor: 'What are you looking for?', eventArtist: 'Event, artist...',
    whichCity: 'Which city?', enterCity: 'Enter a city...', searchButton: 'Search',
    results: 'Results', loading: 'Loading...', noResults: 'No events found',
    tryAnotherSearch: 'Try another search or city.',
    loginTitle: 'Log in', welcomeBack: 'Welcome back',
    email: 'Email', password: 'Password', signIn: 'Sign in',
    noAccount: "Don't have an account?", register: 'Create account',
    registerTitle: 'Create account', createAccount: 'Create an account and discover events',
    fullName: 'Full name', createAccountButton: 'Create account',
    alreadyAccount: 'Already have an account? Log in',
    event: 'Event', tickets: 'Tickets', available: 'available', noTickets: 'No tickets are available.', buyTicket: 'Buy ticket', orderError: 'Error', createOrderError: 'Error creating order', profile: 'My profile', openMenu: 'Open menu', closeMenu: 'Close menu', performers: 'Performers',
    video: 'Video', sponsors: 'Sponsors', share: 'SHARE',
    seatMap: 'View seating map', backToEvents: 'Back to events',
    skipContent: 'Skip to content',
  },
} as const;

type TranslationKey = keyof typeof translations.BS;
type LanguageContextValue = {
  language: LanguageCode;
  setLanguage: (language: LanguageCode) => void;
  hasSelectedLanguage: boolean;
  t: (key: TranslationKey) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

const htmlLanguages: Record<LanguageCode, string> = {
  BS: 'bs', HR: 'hr', SRB: 'sr', CG: 'sr-ME', MKD: 'mk', SLO: 'sl', ENG: 'en',
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>('BS');
  const [hasSelectedLanguage, setHasSelectedLanguage] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
    const valid = saved && Object.prototype.hasOwnProperty.call(translations, saved) ? saved : 'BS';
    setLanguageState(valid);
    setHasSelectedLanguage(Boolean(saved && Object.prototype.hasOwnProperty.call(translations, saved)));
  }, []);

  useEffect(() => {
    document.documentElement.lang = htmlLanguages[language];
  }, [language]);

  const setLanguage = (next: LanguageCode) => {
    setLanguageState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
    setHasSelectedLanguage(true);
  };

  const value = useMemo<LanguageContextValue>(() => ({
    language,
    setLanguage,
    hasSelectedLanguage,
    t: (key) => translations[language][key] || translations.BS[key],
  }), [language, hasSelectedLanguage]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}
