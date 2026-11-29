'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type LanguageCode = 'BS' | 'HR' | 'SRB' | 'CG' | 'MKD' | 'SLO' | 'ENG';

const STORAGE_KEY = 'balkan-events-language';

const translations = {
  BS: {
    chooseLanguage: 'Izaberi jezik', login: 'Prijava', logout: 'Odjava',
    loadingProfile: 'Učitavanje profila…', profileLoadError: 'Podatke trenutno nije moguće učitati. Pokušaj ponovo.', profileLoginRequired: 'Prijava je potrebna za pregled profila.', accountLabel: 'KORISNIČKI RAČUN', myProfile: 'Moj profil', fullNameLabel: 'Ime i prezime', notProvided: 'Nije uneseno', accountType: 'Vrsta računa', administrator: 'Administrator', userRole: 'Korisnik', orderTicketQr: 'Pregled narudžbi, ulaznica i QR kodova', totalTickets: 'Ukupno ulaznica', validTickets: 'Važeće ulaznice', usedTickets: 'Iskorištene ulaznice', changePassword: 'Promjena lozinke', currentPassword: 'Trenutna lozinka', newPassword: 'Nova lozinka (najmanje 8 znakova)', saving: 'Spremanje…', changePasswordButton: 'Promijeni lozinku', passwordMinError: 'Nova lozinka mora imati najmanje 8 znakova.', passwordChanged: 'Lozinka je promijenjena. Prijavi se ponovo zbog sigurnosti.', passwordChangeFailed: 'Promjena lozinke nije uspjela.', passwordChangeUnavailable: 'Trenutno nije moguće promijeniti lozinku.', findEvents: 'Pronađi događaje', myTickets: 'Moje ulaznice', loginToViewTickets: 'Prijavite se da vidite svoje ulaznice.', ticket: 'ULAZNICA', valid: 'VAŽEĆA', used: 'ISKORIŠTENA', date: 'Datum', location: 'Lokacija', ticketType: 'Tip', number: 'Broj', order: 'Narudžba', amount: 'Iznos', fullScreen: 'Puni ekran', close: 'Zatvori', downloadPdf: 'Preuzmi PDF', downloading: 'Preuzimanje…', pdfDownloadError: 'PDF trenutno nije moguće preuzeti. Pokušaj ponovo.', ticketsLoadError: 'Ulaznice trenutno nije moguće učitati.', noPurchasedTickets: 'Još nemaš kupljenih ulaznica.', ticketStatus: 'Status ulaznice',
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
    performerRole:'Izvođač',
    checkoutTitle:'Plaćanje',checkoutNotice:'Stripe TEST MODE. Iznos se učitava isključivo iz baze. Plaćanje se potvrđuje webhookom.',reference:'Referenca',status:'Status',total:'Ukupno',redirecting:'Preusmjeravanje…',payByCard:'Plati karticom (TEST)',stripeNoUrl:'Stripe nije vratio URL',missingOrderId:'Nedostaje ID narudžbe',loadOrderError:'Ne mogu učitati narudžbu',checkoutSessionError:'Greška pri kreiranju Checkout sesije',testCardNotice:'Koristi test karticu 4242 4242 4242 4242',reservedOrder:'Rezervirano',
    organizerTermsTitle:'Uslovi za organizatore',organizerTermsText:'Uslovi korištenja platforme za organizatore događaja. Dokument je u pripremi za pravnu provjeru.',ticketConditionsTitle:'Uslovi kupovine ulaznica',ticketConditionsText:'Uvjeti kupovine i korištenja ulaznica na BALKAN EVENTS platformi. Dokument je u pripremi za pravnu provjeru.',
    faq1q:"Kako kupiti ulaznicu?",faq1a:"Odaberite događaj i kategoriju ulaznice, dodajte je u košaricu i platite. Nakon plaćanja primit ćete e-mail s QR kodom.",faq2q:"Kako prikazati ulaznicu na ulazu?",faq2a:"Otvorite poveznicu iz e-maila ili idite na Moje ulaznice. Pokažite QR kod na ekranu.",faq3q:"Mogu li vratiti ulaznicu?",faq3a:"Povrat je moguć prema politici povrata organizatora. Kontaktirajte nas za pomoć.",faq4q:"Što ako ne dobijem e-mail?",faq4a:"Provjerite neželjenu poštu. Ako e-mail nije stigao, prijavite se i otvorite Moje ulaznice.",faq5q:"Kako postati organizator?",faq5a:"Registrirajte se i odaberite Postani organizator. Nakon verifikacije možete kreirati događaje.",faq6q:"Koje načine plaćanja prihvaćate?",faq6a:"Prihvaćamo glavne kreditne i debitne kartice putem Stripea.",
    aboutTitle:'O nama',aboutDescription:'BALKAN EVENTS je platforma za otkrivanje događaja i prodaju ulaznica na Balkanu. Vlasnik je BAYA eSIM LLC, USA.',aboutPending:'Ova stranica je u pripremi za pravnu provjeru.',contactTitle:'Kontakt',contactIntro:'Imate pitanje? Javite nam se.',contactSent:'Poruka poslana!',contactReply:'Odgovorit ćemo u najkraćem roku.',name:'Ime',faqTitle:'Česta pitanja',faqIntro:'Odgovori na najčešća pitanja.',faqNotFound:'Niste pronašli odgovor?',contactUs:'Kontaktirajte nas',cookiesTitle:'Politika kolačića',cookiesText:'Koristimo kolačiće za funkcionalnost platforme, analitiku i poboljšanje korisničkog iskustva. Detalji će biti ažurirani nakon pravne provjere.',forgotTitle:'Zaboravljena lozinka',checkEmail:'Provjeri e-mail.',error:'Greška',networkError:'Greška mreže',backToLogin:'Nazad na prijavu',newPasswordTitle:'Nova lozinka',token:'Token',setPassword:'Postavi',discoverTitle:'Otkrij događaje',upcoming:'Uskoro',thisWeekend:'Ovaj vikend',recentlyAdded:'Nedavno dodano',noEventsYet:'Još nema događaja.',noUpcoming:'Nema predstojećih događaja.',endOfList:'Kraj liste',loadingEnglish:'Učitavanje...',countries:'Države',countryCatalog:'ISO podaci iz kataloga.',noCountryData:'Nema podataka ili API nije dostupan.',
    privacyTitle:'Politika privatnosti',privacyPending:'Politika privatnosti BALKAN EVENTS platforme. Dokument je u pripremi za pravnu provjeru prije objavljivanja.',termsTitle:'Uslovi korištenja',termsPending:'Uslovi korištenja BALKAN EVENTS platforme. Dokument je u pripremi za pravnu provjeru prije objavljivanja.',refundTitle:'Politika povrata i otkazivanja',refundPending:'Politika povrata novca i otkazivanja događaja. Dokument je u pripremi za pravnu provjeru prije objavljivanja.',contactLabel:'Kontakt:',
    mfaTitle:'MFA potvrda',mfaPrompt:'Unesi TOTP ili recovery kod',code:'Kod',confirm:'Potvrdi',loginFailed:'Prijava nije uspjela. Provjeri podatke.',serverConnectionError:'Trenutno nije moguće povezati se sa serverom. Pokušaj ponovo.',invalidCode:'Kod nije ispravan ili je istekao.',passwordMinLength:'Lozinka mora imati najmanje 8 znakova.',registrationFailed:'Registracija nije uspjela. Provjeri podatke.',registrationError:'Greška pri registraciji',creating:'Kreiranje...',categoriesLoadError:'Nije moguće učitati kategorije. Pokušaj ponovo kasnije.',unknownCategory:'Kategorija nije pronađena',citiesIntro:'Pronađi događaje u svom gradu.',categoriesIntro:'Istraži događaje po tipu.',noCategories:'Nema kategorija',catalogUnavailable:'Katalog se učitava ili API nije dostupan.',supportTitle:'Podrška',subject:'Naslov',message:'Poruka',send:'Pošalji',loginToSend:'Prijavite se za slanje upita',sendFailed:'Slanje nije uspjelo',sendError:'Greška pri slanju',supportSent:'Vaš upit je poslan. Odgovorićemo uskoro.',
  },
  HR: {
    chooseLanguage: 'Odaberi jezik', login: 'Prijava', logout: 'Odjava',
    loadingProfile: 'Učitavanje profila…', profileLoadError: 'Podatke trenutačno nije moguće učitati. Pokušaj ponovno.', profileLoginRequired: 'Za pregled profila potrebna je prijava.', accountLabel: 'KORISNIČKI RAČUN', myProfile: 'Moj profil', fullNameLabel: 'Ime i prezime', notProvided: 'Nije uneseno', accountType: 'Vrsta računa', administrator: 'Administrator', userRole: 'Korisnik', orderTicketQr: 'Pregled narudžbi, ulaznica i QR kodova', totalTickets: 'Ukupno ulaznica', validTickets: 'Važeće ulaznice', usedTickets: 'Iskorištene ulaznice', changePassword: 'Promjena lozinke', currentPassword: 'Trenutačna lozinka', newPassword: 'Nova lozinka (najmanje 8 znakova)', saving: 'Spremanje…', changePasswordButton: 'Promijeni lozinku', passwordMinError: 'Nova lozinka mora imati najmanje 8 znakova.', passwordChanged: 'Lozinka je promijenjena. Ponovno se prijavi radi sigurnosti.', passwordChangeFailed: 'Promjena lozinke nije uspjela.', passwordChangeUnavailable: 'Trenutačno nije moguće promijeniti lozinku.', findEvents: 'Pronađi događaje', myTickets: 'Moje ulaznice', loginToViewTickets: 'Prijavite se kako biste vidjeli svoje ulaznice.', ticket: 'ULAZNICA', valid: 'VAŽEĆA', used: 'ISKORIŠTENA', date: 'Datum', location: 'Lokacija', ticketType: 'Vrsta', number: 'Broj', order: 'Narudžba', amount: 'Iznos', fullScreen: 'Puni zaslon', close: 'Zatvori', downloadPdf: 'Preuzmi PDF', downloading: 'Preuzimanje…', pdfDownloadError: 'PDF trenutačno nije moguće preuzeti. Pokušaj ponovno.', ticketsLoadError: 'Ulaznice trenutačno nije moguće učitati.', noPurchasedTickets: 'Još nemaš kupljenih ulaznica.', ticketStatus: 'Status ulaznice',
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
    performerRole:'Izvođač',
    checkoutTitle:'Plaćanje',checkoutNotice:'Stripe TEST MODE. Iznos se učitava isključivo iz baze. Plaćanje se potvrđuje webhookom.',reference:'Referenca',status:'Status',total:'Ukupno',redirecting:'Preusmjeravanje…',payByCard:'Plati karticom (TEST)',stripeNoUrl:'Stripe nije vratio URL',missingOrderId:'Nedostaje ID narudžbe',loadOrderError:'Ne mogu učitati narudžbu',checkoutSessionError:'Pogreška pri izradi Checkout sesije',testCardNotice:'Koristi testnu karticu 4242 4242 4242 4242',reservedOrder:'Rezervirano',
    organizerTermsTitle:'Uvjeti za organizatore',organizerTermsText:'Uvjeti korištenja platforme za organizatore događaja. Dokument je u pripremi za pravnu provjeru.',ticketConditionsTitle:'Uvjeti kupnje ulaznica',ticketConditionsText:'Uvjeti kupnje i korištenja ulaznica na platformi BALKAN EVENTS. Dokument je u pripremi za pravnu provjeru.',
    faq1q:"Kako kupiti ulaznicu?",faq1a:"Odaberite događaj i kategoriju ulaznice, dodajte je u košaricu i platite. Nakon plaćanja primit ćete e-poštu s QR kodom.",faq2q:"Kako prikazati ulaznicu na ulazu?",faq2a:"Otvorite poveznicu iz e-pošte ili idite na Moje ulaznice. Pokažite QR kod na zaslonu.",faq3q:"Mogu li vratiti ulaznicu?",faq3a:"Povrat je moguć prema pravilima povrata organizatora. Kontaktirajte nas za pomoć.",faq4q:"Što ako ne dobijem e-poštu?",faq4a:"Provjerite neželjenu poštu. Ako poruka nije stigla, prijavite se i otvorite Moje ulaznice.",faq5q:"Kako postati organizator?",faq5a:"Registrirajte se i odaberite Postani organizator. Nakon provjere možete kreirati događaje.",faq6q:"Koje načine plaćanja prihvaćate?",faq6a:"Prihvaćamo glavne kreditne i debitne kartice putem Stripea.",
    aboutTitle:'O nama',aboutDescription:'BALKAN EVENTS je platforma za otkrivanje događaja i prodaju ulaznica na Balkanu. Vlasnik je BAYA eSIM LLC, SAD.',aboutPending:'Ova je stranica u pripremi za pravnu provjeru.',contactTitle:'Kontakt',contactIntro:'Imate pitanje? Javite nam se.',contactSent:'Poruka je poslana!',contactReply:'Odgovorit ćemo u najkraćem roku.',name:'Ime',faqTitle:'Česta pitanja',faqIntro:'Odgovori na najčešća pitanja.',faqNotFound:'Niste pronašli odgovor?',contactUs:'Kontaktirajte nas',cookiesTitle:'Politika kolačića',cookiesText:'Koristimo kolačiće za funkcionalnost platforme, analitiku i poboljšanje korisničkog iskustva. Pojedinosti će biti ažurirane nakon pravne provjere.',forgotTitle:'Zaboravljena lozinka',checkEmail:'Provjeri e-poštu.',error:'Pogreška',networkError:'Pogreška mreže',backToLogin:'Natrag na prijavu',newPasswordTitle:'Nova lozinka',token:'Token',setPassword:'Postavi',discoverTitle:'Otkrij događaje',upcoming:'Uskoro',thisWeekend:'Ovaj vikend',recentlyAdded:'Nedavno dodano',noEventsYet:'Još nema događaja.',noUpcoming:'Nema nadolazećih događaja.',endOfList:'Kraj popisa',loadingEnglish:'Učitavanje...',countries:'Države',countryCatalog:'ISO podaci iz kataloga.',noCountryData:'Nema podataka ili API nije dostupan.',
    privacyTitle:'Politika privatnosti',privacyPending:'Politika privatnosti platforme BALKAN EVENTS. Dokument je u pripremi za pravnu provjeru prije objave.',termsTitle:'Uvjeti korištenja',termsPending:'Uvjeti korištenja platforme BALKAN EVENTS. Dokument je u pripremi za pravnu provjeru prije objave.',refundTitle:'Politika povrata i otkazivanja',refundPending:'Politika povrata novca i otkazivanja događaja. Dokument je u pripremi za pravnu provjeru prije objave.',contactLabel:'Kontakt:',
    mfaTitle:'MFA potvrda',mfaPrompt:'Unesi TOTP ili recovery kod',code:'Kod',confirm:'Potvrdi',loginFailed:'Prijava nije uspjela. Provjeri podatke.',serverConnectionError:'Trenutačno se nije moguće povezati s poslužiteljem. Pokušaj ponovno.',invalidCode:'Kod nije točan ili je istekao.',passwordMinLength:'Lozinka mora sadržavati najmanje 8 znakova.',registrationFailed:'Registracija nije uspjela. Provjeri podatke.',registrationError:'Pogreška pri registraciji',creating:'Kreiranje...',categoriesLoadError:'Nije moguće učitati kategorije. Pokušaj ponovno kasnije.',unknownCategory:'Kategorija nije pronađena',citiesIntro:'Pronađi događaje u svom gradu.',categoriesIntro:'Istraži događaje prema vrsti.',noCategories:'Nema kategorija',catalogUnavailable:'Katalog se učitava ili API nije dostupan.',supportTitle:'Podrška',subject:'Naslov',message:'Poruka',send:'Pošalji',loginToSend:'Prijavite se za slanje upita',sendFailed:'Slanje nije uspjelo',sendError:'Pogreška pri slanju',supportSent:'Vaš upit je poslan. Odgovorit ćemo uskoro.',
  },
  SRB: {
    chooseLanguage: 'Izaberi jezik', login: 'Prijava', logout: 'Odjava',
    loadingProfile: 'Učitavanje profila…', profileLoadError: 'Podatke trenutno nije moguće učitati. Pokušaj ponovo.', profileLoginRequired: 'Prijava je potrebna za pregled profila.', accountLabel: 'KORISNIČKI NALOG', myProfile: 'Moj profil', fullNameLabel: 'Ime i prezime', notProvided: 'Nije uneto', accountType: 'Vrsta naloga', administrator: 'Administrator', userRole: 'Korisnik', orderTicketQr: 'Pregled porudžbina, ulaznica i QR kodova', totalTickets: 'Ukupno ulaznica', validTickets: 'Važeće ulaznice', usedTickets: 'Iskorišćene ulaznice', changePassword: 'Promena lozinke', currentPassword: 'Trenutna lozinka', newPassword: 'Nova lozinka (najmanje 8 znakova)', saving: 'Čuvanje…', changePasswordButton: 'Promeni lozinku', passwordMinError: 'Nova lozinka mora imati najmanje 8 znakova.', passwordChanged: 'Lozinka je promenjena. Prijavi se ponovo zbog bezbednosti.', passwordChangeFailed: 'Promena lozinke nije uspela.', passwordChangeUnavailable: 'Trenutno nije moguće promeniti lozinku.', findEvents: 'Pronađi događaje', myTickets: 'Moje ulaznice', loginToViewTickets: 'Prijavite se da biste videli svoje ulaznice.', ticket: 'ULAZNICA', valid: 'VAŽEĆA', used: 'ISKORIŠĆENA', date: 'Datum', location: 'Lokacija', ticketType: 'Tip', number: 'Broj', order: 'Porudžbina', amount: 'Iznos', fullScreen: 'Ceo ekran', close: 'Zatvori', downloadPdf: 'Preuzmi PDF', downloading: 'Preuzimanje…', pdfDownloadError: 'PDF trenutno nije moguće preuzeti. Pokušaj ponovo.', ticketsLoadError: 'Ulaznice trenutno nije moguće učitati.', noPurchasedTickets: 'Još nemaš kupljenih ulaznica.', ticketStatus: 'Status ulaznice',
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
    performerRole:'Izvođač',
    checkoutTitle:'Plaćanje',checkoutNotice:'Stripe TEST MODE. Iznos se učitava isključivo iz baze. Plaćanje se potvrđuje webhookom.',reference:'Referenca',status:'Status',total:'Ukupno',redirecting:'Preusmeravanje…',payByCard:'Plati karticom (TEST)',stripeNoUrl:'Stripe nije vratio URL',missingOrderId:'Nedostaje ID porudžbine',loadOrderError:'Ne mogu da učitam porudžbinu',checkoutSessionError:'Greška pri kreiranju Checkout sesije',testCardNotice:'Koristi test karticu 4242 4242 4242 4242',reservedOrder:'Rezervisano',
    organizerTermsTitle:'Uslovi za organizatore',organizerTermsText:'Uslovi korišćenja platforme za organizatore događaja. Dokument je u pripremi za pravnu proveru.',ticketConditionsTitle:'Uslovi kupovine ulaznica',ticketConditionsText:'Uslovi kupovine i korišćenja ulaznica na platformi BALKAN EVENTS. Dokument je u pripremi za pravnu proveru.',
    faq1q:"Kako kupiti ulaznicu?",faq1a:"Izaberite događaj i kategoriju ulaznice, dodajte je u korpu i platite. Nakon plaćanja dobićete e-poruku sa QR kodom.",faq2q:"Kako prikazati ulaznicu na ulazu?",faq2a:"Otvorite link iz e-poruke ili idite na Moje ulaznice. Pokažite QR kod na ekranu.",faq3q:"Mogu li vratiti ulaznicu?",faq3a:"Povraćaj je moguć prema pravilima organizatora. Kontaktirajte nas za pomoć.",faq4q:"Šta ako ne dobijem e-poruku?",faq4a:"Proverite neželjenu poštu. Ako poruka nije stigla, prijavite se i otvorite Moje ulaznice.",faq5q:"Kako postati organizator?",faq5a:"Registrujte se i izaberite Postani organizator. Nakon verifikacije možete kreirati događaje.",faq6q:"Koje načine plaćanja prihvatate?",faq6a:"Prihvatamo glavne kreditne i debitne kartice putem Stripe-a.",
    aboutTitle:'O nama',aboutDescription:'BALKAN EVENTS je platforma za otkrivanje događaja i prodaju ulaznica na Balkanu. Vlasnik je BAYA eSIM LLC, SAD.',aboutPending:'Ova stranica je u pripremi za pravnu proveru.',contactTitle:'Kontakt',contactIntro:'Imate pitanje? Javite nam se.',contactSent:'Poruka je poslata!',contactReply:'Odgovorićemo u najkraćem roku.',name:'Ime',faqTitle:'Česta pitanja',faqIntro:'Odgovori na najčešća pitanja.',faqNotFound:'Niste pronašli odgovor?',contactUs:'Kontaktirajte nas',cookiesTitle:'Politika kolačića',cookiesText:'Koristimo kolačiće za funkcionalnost platforme, analitiku i poboljšanje korisničkog iskustva. Detalji će biti ažurirani nakon pravne provere.',forgotTitle:'Zaboravljena lozinka',checkEmail:'Proveri e-poštu.',error:'Greška',networkError:'Greška mreže',backToLogin:'Nazad na prijavu',newPasswordTitle:'Nova lozinka',token:'Token',setPassword:'Postavi',discoverTitle:'Otkrij događaje',upcoming:'Uskoro',thisWeekend:'Ovog vikenda',recentlyAdded:'Nedavno dodato',noEventsYet:'Još nema događaja.',noUpcoming:'Nema predstojećih događaja.',endOfList:'Kraj liste',loadingEnglish:'Učitavanje...',countries:'Države',countryCatalog:'ISO podaci iz kataloga.',noCountryData:'Nema podataka ili API nije dostupan.',
    privacyTitle:'Politika privatnosti',privacyPending:'Politika privatnosti platforme BALKAN EVENTS. Dokument je u pripremi za pravnu proveru pre objavljivanja.',termsTitle:'Uslovi korišćenja',termsPending:'Uslovi korišćenja platforme BALKAN EVENTS. Dokument je u pripremi za pravnu proveru pre objavljivanja.',refundTitle:'Politika povraćaja i otkazivanja',refundPending:'Politika povraćaja novca i otkazivanja događaja. Dokument je u pripremi za pravnu proveru pre objavljivanja.',contactLabel:'Kontakt:',
    mfaTitle:'MFA potvrda',mfaPrompt:'Unesi TOTP ili recovery kod',code:'Kod',confirm:'Potvrdi',loginFailed:'Prijava nije uspela. Proveri podatke.',serverConnectionError:'Trenutno nije moguće povezati se sa serverom. Pokušaj ponovo.',invalidCode:'Kod nije ispravan ili je istekao.',passwordMinLength:'Lozinka mora imati najmanje 8 znakova.',registrationFailed:'Registracija nije uspela. Proveri podatke.',registrationError:'Greška pri registraciji',creating:'Kreiranje...',categoriesLoadError:'Nije moguće učitati kategorije. Pokušaj ponovo kasnije.',unknownCategory:'Kategorija nije pronađena',citiesIntro:'Pronađi događaje u svom gradu.',categoriesIntro:'Istraži događaje po tipu.',noCategories:'Nema kategorija',catalogUnavailable:'Katalog se učitava ili API nije dostupan.',supportTitle:'Podrška',subject:'Naslov',message:'Poruka',send:'Pošalji',loginToSend:'Prijavite se za slanje upita',sendFailed:'Slanje nije uspelo',sendError:'Greška pri slanju',supportSent:'Vaš upit je poslat. Odgovorićemo uskoro.',
  },
  CG: {
    chooseLanguage: 'Izaberi jezik', login: 'Prijava', logout: 'Odjava',
    loadingProfile: 'Učitavanje profila…', profileLoadError: 'Podatke trenutno nije moguće učitati. Pokušaj ponovo.', profileLoginRequired: 'Prijava je potrebna za pregled profila.', accountLabel: 'KORISNIČKI RAČUN', myProfile: 'Moj profil', fullNameLabel: 'Ime i prezime', notProvided: 'Nije uneseno', accountType: 'Vrsta računa', administrator: 'Administrator', userRole: 'Korisnik', orderTicketQr: 'Pregled narudžbi, ulaznica i QR kodova', totalTickets: 'Ukupno ulaznica', validTickets: 'Važeće ulaznice', usedTickets: 'Iskorišćene ulaznice', changePassword: 'Promjena lozinke', currentPassword: 'Trenutna lozinka', newPassword: 'Nova lozinka (najmanje 8 znakova)', saving: 'Čuvanje…', changePasswordButton: 'Promijeni lozinku', passwordMinError: 'Nova lozinka mora imati najmanje 8 znakova.', passwordChanged: 'Lozinka je promijenjena. Prijavi se ponovo zbog sigurnosti.', passwordChangeFailed: 'Promjena lozinke nije uspjela.', passwordChangeUnavailable: 'Trenutno nije moguće promijeniti lozinku.', findEvents: 'Pronađi događaje', myTickets: 'Moje ulaznice', loginToViewTickets: 'Prijavite se da vidite svoje ulaznice.', ticket: 'ULAZNICA', valid: 'VAŽEĆA', used: 'ISKORIŠĆENA', date: 'Datum', location: 'Lokacija', ticketType: 'Tip', number: 'Broj', order: 'Narudžba', amount: 'Iznos', fullScreen: 'Puni ekran', close: 'Zatvori', downloadPdf: 'Preuzmi PDF', downloading: 'Preuzimanje…', pdfDownloadError: 'PDF trenutno nije moguće preuzeti. Pokušaj ponovo.', ticketsLoadError: 'Ulaznice trenutno nije moguće učitati.', noPurchasedTickets: 'Još nemaš kupljenih ulaznica.', ticketStatus: 'Status ulaznice',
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
    performerRole:'Izvođač',
    checkoutTitle:'Plaćanje',checkoutNotice:'Stripe TEST MODE. Iznos se učitava isključivo iz baze. Plaćanje se potvrđuje webhookom.',reference:'Referenca',status:'Status',total:'Ukupno',redirecting:'Preusmjeravanje…',payByCard:'Plati karticom (TEST)',stripeNoUrl:'Stripe nije vratio URL',missingOrderId:'Nedostaje ID narudžbe',loadOrderError:'Ne mogu učitati narudžbu',checkoutSessionError:'Greška pri kreiranju Checkout sesije',testCardNotice:'Koristi test karticu 4242 4242 4242 4242',reservedOrder:'Rezervisano',
    organizerTermsTitle:'Uslovi za organizatore',organizerTermsText:'Uslovi korišćenja platforme za organizatore događaja. Dokument je u pripremi za pravnu provjeru.',ticketConditionsTitle:'Uslovi kupovine ulaznica',ticketConditionsText:'Uslovi kupovine i korišćenja ulaznica na platformi BALKAN EVENTS. Dokument je u pripremi za pravnu provjeru.',
    faq1q:"Kako kupiti ulaznicu?",faq1a:"Izaberite događaj i kategoriju ulaznice, dodajte je u korpu i platite. Nakon plaćanja dobićete e-mail sa QR kodom.",faq2q:"Kako prikazati ulaznicu na ulazu?",faq2a:"Otvorite link iz e-maila ili idite na Moje ulaznice. Pokažite QR kod na ekranu.",faq3q:"Mogu li vratiti ulaznicu?",faq3a:"Povraćaj je moguć prema pravilima organizatora. Kontaktirajte nas za pomoć.",faq4q:"Šta ako ne dobijem e-mail?",faq4a:"Provjerite neželjenu poštu. Ako poruka nije stigla, prijavite se i otvorite Moje ulaznice.",faq5q:"Kako postati organizator?",faq5a:"Registrujte se i izaberite Postani organizator. Nakon verifikacije možete kreirati događaje.",faq6q:"Koje načine plaćanja prihvatate?",faq6a:"Prihvatamo glavne kreditne i debitne kartice putem Stripe-a.",
    aboutTitle:'O nama',aboutDescription:'BALKAN EVENTS je platforma za otkrivanje događaja i prodaju ulaznica na Balkanu. Vlasnik je BAYA eSIM LLC, SAD.',aboutPending:'Ova stranica je u pripremi za pravnu provjeru.',contactTitle:'Kontakt',contactIntro:'Imate pitanje? Javite nam se.',contactSent:'Poruka je poslata!',contactReply:'Odgovorićemo u najkraćem roku.',name:'Ime',faqTitle:'Česta pitanja',faqIntro:'Odgovori na najčešća pitanja.',faqNotFound:'Nijeste pronašli odgovor?',contactUs:'Kontaktirajte nas',cookiesTitle:'Politika kolačića',cookiesText:'Koristimo kolačiće za funkcionalnost platforme, analitiku i poboljšanje korisničkog iskustva. Detalji će biti ažurirani nakon pravne provjere.',forgotTitle:'Zaboravljena lozinka',checkEmail:'Provjeri e-mail.',error:'Greška',networkError:'Greška mreže',backToLogin:'Nazad na prijavu',newPasswordTitle:'Nova lozinka',token:'Token',setPassword:'Postavi',discoverTitle:'Otkrij događaje',upcoming:'Uskoro',thisWeekend:'Ovog vikenda',recentlyAdded:'Nedavno dodato',noEventsYet:'Još nema događaja.',noUpcoming:'Nema predstojećih događaja.',endOfList:'Kraj liste',loadingEnglish:'Učitavanje...',countries:'Države',countryCatalog:'ISO podaci iz kataloga.',noCountryData:'Nema podataka ili API nije dostupan.',
    privacyTitle:'Politika privatnosti',privacyPending:'Politika privatnosti BALKAN EVENTS platforme. Dokument je u pripremi za pravnu provjeru prije objavljivanja.',termsTitle:'Uslovi korišćenja',termsPending:'Uslovi korišćenja BALKAN EVENTS platforme. Dokument je u pripremi za pravnu provjeru prije objavljivanja.',refundTitle:'Politika povraćaja i otkazivanja',refundPending:'Politika povraćaja novca i otkazivanja događaja. Dokument je u pripremi za pravnu provjeru prije objavljivanja.',contactLabel:'Kontakt:',
    mfaTitle:'MFA potvrda',mfaPrompt:'Unesi TOTP ili recovery kod',code:'Kod',confirm:'Potvrdi',loginFailed:'Prijava nije uspjela. Provjeri podatke.',serverConnectionError:'Trenutno se nije moguće povezati sa serverom. Pokušaj ponovo.',invalidCode:'Kod nije ispravan ili je istekao.',passwordMinLength:'Lozinka mora imati najmanje 8 znakova.',registrationFailed:'Registracija nije uspjela. Provjeri podatke.',registrationError:'Greška pri registraciji',creating:'Kreiranje...',categoriesLoadError:'Nije moguće učitati kategorije. Pokušaj ponovo kasnije.',unknownCategory:'Kategorija nije pronađena',citiesIntro:'Pronađi događaje u svom gradu.',categoriesIntro:'Istraži događaje po tipu.',noCategories:'Nema kategorija',catalogUnavailable:'Katalog se učitava ili API nije dostupan.',supportTitle:'Podrška',subject:'Naslov',message:'Poruka',send:'Pošalji',loginToSend:'Prijavite se za slanje upita',sendFailed:'Slanje nije uspjelo',sendError:'Greška pri slanju',supportSent:'Vaš upit je poslat. Odgovorićemo uskoro.',
  },
  MKD: {
    chooseLanguage: 'Избери јазик', login: 'Најава', logout: 'Одјава',
    loadingProfile: 'Се вчитува профилот…', profileLoadError: 'Податоците не може да се вчитаат во моментов. Обиди се повторно.', profileLoginRequired: 'Потребна е најава за преглед на профилот.', accountLabel: 'КОРИСНИЧКА СМЕТКА', myProfile: 'Мој профил', fullNameLabel: 'Име и презиме', notProvided: 'Не е внесено', accountType: 'Тип на сметка', administrator: 'Администратор', userRole: 'Корисник', orderTicketQr: 'Преглед на нарачки, билети и QR-кодови', totalTickets: 'Вкупно билети', validTickets: 'Важечки билети', usedTickets: 'Искористени билети', changePassword: 'Промена на лозинка', currentPassword: 'Тековна лозинка', newPassword: 'Нова лозинка (најмалку 8 знаци)', saving: 'Се зачувува…', changePasswordButton: 'Промени лозинка', passwordMinError: 'Новата лозинка мора да има најмалку 8 знаци.', passwordChanged: 'Лозинката е променета. Најави се повторно за безбедност.', passwordChangeFailed: 'Промената на лозинката не успеа.', passwordChangeUnavailable: 'Промената на лозинката не е достапна во моментов.', findEvents: 'Пронајди настани', myTickets: 'Мои билети', loginToViewTickets: 'Најавете се за да ги видите вашите билети.', ticket: 'БИЛЕТ', valid: 'ВАЖЕЧКИ', used: 'ИСКОРИСТЕН', date: 'Датум', location: 'Локација', ticketType: 'Тип', number: 'Број', order: 'Нарачка', amount: 'Износ', fullScreen: 'Цел екран', close: 'Затвори', downloadPdf: 'Преземи PDF', downloading: 'Се презема…', pdfDownloadError: 'PDF не може да се преземе во моментов. Обиди се повторно.', ticketsLoadError: 'Билетите не може да се вчитаат во моментов.', noPurchasedTickets: 'Сè уште немаш купено билети.', ticketStatus: 'Статус на билет',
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
    performerRole:'Изведувач',
    checkoutTitle:'Плаќање',checkoutNotice:'Stripe TEST MODE. Износот се вчитува исклучиво од базата. Плаќањето се потврдува преку webhook.',reference:'Референца',status:'Статус',total:'Вкупно',redirecting:'Пренасочување…',payByCard:'Плати со картичка (TEST)',stripeNoUrl:'Stripe не врати URL',missingOrderId:'Недостасува ID на нарачката',loadOrderError:'Нарачката не може да се вчита',checkoutSessionError:'Грешка при креирање Checkout сесија',testCardNotice:'Користете тест картичка 4242 4242 4242 4242',reservedOrder:'Резервирано',
    organizerTermsTitle:'Услови за организатори',organizerTermsText:'Услови за користење на платформата за организатори на настани. Документот е во подготовка за правна проверка.',ticketConditionsTitle:'Услови за купување билети',ticketConditionsText:'Услови за купување и користење билети на платформата BALKAN EVENTS. Документот е во подготовка за правна проверка.',
    faq1q:"Како да купам билет?",faq1a:"Изберете настан и категорија на билет, додајте го во кошничката и платете. По плаќањето ќе добиете е-пошта со QR-код.",faq2q:"Како да го покажам билетот на влез?",faq2a:"Отворете ја врската од е-поштата или одете во Мои билети. Покажете го QR-кодот на екранот.",faq3q:"Може ли да го вратам билетот?",faq3a:"Повратот е можен според политиката на организаторот. Контактирајте нè за помош.",faq4q:"Што ако не добијам е-пошта?",faq4a:"Проверете ја папката за несакана пошта. Ако пораката не пристигнала, најавете се и отворете Мои билети.",faq5q:"Како да станам организатор?",faq5a:"Регистрирајте се и изберете Стани организатор. По верификацијата можете да креирате настани.",faq6q:"Кои начини на плаќање ги прифаќате?",faq6a:"Прифаќаме главни кредитни и дебитни картички преку Stripe.",
    aboutTitle:'За нас',aboutDescription:'BALKAN EVENTS е платформа за откривање настани и продажба на билети на Балканот. Сопственик е BAYA eSIM LLC, САД.',aboutPending:'Оваа страница е во подготовка за правна проверка.',contactTitle:'Контакт',contactIntro:'Имате прашање? Контактирајте нè.',contactSent:'Пораката е испратена!',contactReply:'Ќе одговориме во најкраток рок.',name:'Име',faqTitle:'Често поставувани прашања',faqIntro:'Одговори на најчестите прашања.',faqNotFound:'Не го најдовте одговорот?',contactUs:'Контактирајте нè',cookiesTitle:'Политика за колачиња',cookiesText:'Користиме колачиња за функционалност на платформата, аналитика и подобрување на корисничкото искуство. Деталите ќе бидат ажурирани по правната проверка.',forgotTitle:'Заборавена лозинка',checkEmail:'Проверете ја е-поштата.',error:'Грешка',networkError:'Мрежна грешка',backToLogin:'Назад кон најавата',newPasswordTitle:'Нова лозинка',token:'Токен',setPassword:'Постави',discoverTitle:'Откриј настани',upcoming:'Претстојни',thisWeekend:'Овој викенд',recentlyAdded:'Неодамна додадени',noEventsYet:'Сè уште нема настани.',noUpcoming:'Нема претстојни настани.',endOfList:'Крај на листата',loadingEnglish:'Се вчитува...',countries:'Држави',countryCatalog:'ISO податоци од каталогот.',noCountryData:'Нема податоци или API не е достапен.',
    privacyTitle:'Политика за приватност',privacyPending:'Политиката за приватност на платформата BALKAN EVENTS. Документот е во подготовка за правна проверка пред објавување.',termsTitle:'Услови за користење',termsPending:'Условите за користење на платформата BALKAN EVENTS. Документот е во подготовка за правна проверка пред објавување.',refundTitle:'Политика за поврат и откажување',refundPending:'Политиката за поврат на средства и откажување на настани. Документот е во подготовка за правна проверка пред објавување.',contactLabel:'Контакт:',
    mfaTitle:'MFA потврда',mfaPrompt:'Внеси TOTP или recovery код',code:'Код',confirm:'Потврди',loginFailed:'Најавата не успеа. Провери ги податоците.',serverConnectionError:'Во моментов не може да се воспостави врска со серверот. Обиди се повторно.',invalidCode:'Кодот е неточен или истечен.',passwordMinLength:'Лозинката мора да има најмалку 8 знаци.',registrationFailed:'Регистрацијата не успеа. Провери ги податоците.',registrationError:'Грешка при регистрација',creating:'Се креира...',categoriesLoadError:'Категориите не може да се вчитаат. Обиди се повторно подоцна.',unknownCategory:'Категоријата не е пронајдена',citiesIntro:'Пронајди настани во твојот град.',categoriesIntro:'Истражи настани по тип.',noCategories:'Нема категории',catalogUnavailable:'Каталогот се вчитува или API не е достапен.',supportTitle:'Поддршка',subject:'Наслов',message:'Порака',send:'Испрати',loginToSend:'Најавете се за да испратите барање',sendFailed:'Испраќањето не успеа',sendError:'Грешка при испраќање',supportSent:'Вашето барање е испратено. Наскоро ќе добиете одговор.',
  },
  SLO: {
    chooseLanguage: 'Izberi jezik', login: 'Prijava', logout: 'Odjava',
    loadingProfile: 'Nalaganje profila…', profileLoadError: 'Podatkov trenutno ni mogoče naložiti. Poskusi znova.', profileLoginRequired: 'Za ogled profila se moraš prijaviti.', accountLabel: 'UPORABNIŠKI RAČUN', myProfile: 'Moj profil', fullNameLabel: 'Ime in priimek', notProvided: 'Ni vneseno', accountType: 'Vrsta računa', administrator: 'Administrator', userRole: 'Uporabnik', orderTicketQr: 'Pregled naročil, vstopnic in QR-kod', totalTickets: 'Skupno število vstopnic', validTickets: 'Veljavne vstopnice', usedTickets: 'Uporabljene vstopnice', changePassword: 'Sprememba gesla', currentPassword: 'Trenutno geslo', newPassword: 'Novo geslo (najmanj 8 znakov)', saving: 'Shranjevanje…', changePasswordButton: 'Spremeni geslo', passwordMinError: 'Novo geslo mora vsebovati vsaj 8 znakov.', passwordChanged: 'Geslo je spremenjeno. Zaradi varnosti se znova prijavi.', passwordChangeFailed: 'Sprememba gesla ni uspela.', passwordChangeUnavailable: 'Gesla trenutno ni mogoče spremeniti.', findEvents: 'Poišči dogodke', myTickets: 'Moje vstopnice', loginToViewTickets: 'Prijavite se za ogled svojih vstopnic.', ticket: 'VSTOPNICA', valid: 'VELJAVNA', used: 'UPORABLJENA', date: 'Datum', location: 'Lokacija', ticketType: 'Vrsta', number: 'Številka', order: 'Naročilo', amount: 'Znesek', fullScreen: 'Celozaslonski način', close: 'Zapri', downloadPdf: 'Prenesi PDF', downloading: 'Prenos…', pdfDownloadError: 'PDF-ja trenutno ni mogoče prenesti. Poskusi znova.', ticketsLoadError: 'Vstopnic trenutno ni mogoče naložiti.', noPurchasedTickets: 'Še nimaš kupljenih vstopnic.', ticketStatus: 'Stanje vstopnice',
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
    performerRole:'Izvajalec',
    checkoutTitle:'Plačilo',checkoutNotice:'Stripe TEST MODE. Znesek se naloži izključno iz baze. Plačilo se potrdi prek webhooka.',reference:'Referenca',status:'Stanje',total:'Skupaj',redirecting:'Preusmerjanje…',payByCard:'Plačaj s kartico (TEST)',stripeNoUrl:'Stripe ni vrnil URL-ja',missingOrderId:'Manjka ID naročila',loadOrderError:'Naročila ni mogoče naložiti',checkoutSessionError:'Napaka pri ustvarjanju seje Checkout',testCardNotice:'Uporabite testno kartico 4242 4242 4242 4242',reservedOrder:'Rezervirano',
    organizerTermsTitle:'Pogoji za organizatorje',organizerTermsText:'Pogoji uporabe platforme za organizatorje dogodkov. Dokument je v pripravi za pravni pregled.',ticketConditionsTitle:'Pogoji nakupa vstopnic',ticketConditionsText:'Pogoji nakupa in uporabe vstopnic na platformi BALKAN EVENTS. Dokument je v pripravi za pravni pregled.',
    faq1q:"Kako kupim vstopnico?",faq1a:"Izberite dogodek in kategorijo vstopnice, dodajte jo v košarico in plačajte. Po plačilu boste prejeli e-pošto s kodo QR.",faq2q:"Kako pokažem vstopnico na vhodu?",faq2a:"Odprite povezavo iz e-pošte ali pojdite na Moje vstopnice. Na zaslonu pokažite kodo QR.",faq3q:"Ali lahko vrnem vstopnico?",faq3a:"Vračilo je mogoče v skladu s pravilnikom organizatorja. Za pomoč nas kontaktirajte.",faq4q:"Kaj če ne prejmem e-pošte?",faq4a:"Preverite mapo z neželeno pošto. Če sporočila ni, se prijavite in odprite Moje vstopnice.",faq5q:"Kako postanem organizator?",faq5a:"Registrirajte se in izberite Postani organizator. Po preverjanju lahko ustvarjate dogodke.",faq6q:"Katere načine plačila sprejemate?",faq6a:"Sprejemamo glavne kreditne in debetne kartice prek Stripe.",
    aboutTitle:'O nas',aboutDescription:'BALKAN EVENTS je platforma za odkrivanje dogodkov in prodajo vstopnic na Balkanu. Lastnik je BAYA eSIM LLC, ZDA.',aboutPending:'Ta stran je v pripravi za pravni pregled.',contactTitle:'Stik',contactIntro:'Imate vprašanje? Pišite nam.',contactSent:'Sporočilo je poslano!',contactReply:'Odgovorili vam bomo v najkrajšem času.',name:'Ime',faqTitle:'Pogosta vprašanja',faqIntro:'Odgovori na najpogostejša vprašanja.',faqNotFound:'Niste našli odgovora?',contactUs:'Kontaktirajte nas',cookiesTitle:'Pravilnik o piškotkih',cookiesText:'Piškotke uporabljamo za delovanje platforme, analitiko in izboljšanje uporabniške izkušnje. Podrobnosti bodo posodobljene po pravnem pregledu.',forgotTitle:'Pozabljeno geslo',checkEmail:'Preveri e-pošto.',error:'Napaka',networkError:'Napaka omrežja',backToLogin:'Nazaj na prijavo',newPasswordTitle:'Novo geslo',token:'Žeton',setPassword:'Nastavi',discoverTitle:'Odkrij dogodke',upcoming:'Prihajajoči',thisWeekend:'Ta konec tedna',recentlyAdded:'Nedavno dodano',noEventsYet:'Dogodkov še ni.',noUpcoming:'Ni prihajajočih dogodkov.',endOfList:'Konec seznama',loadingEnglish:'Nalaganje...',countries:'Države',countryCatalog:'Podatki ISO iz kataloga.',noCountryData:'Ni podatkov ali API ni na voljo.',
    privacyTitle:'Pravilnik o zasebnosti',privacyPending:'Pravilnik o zasebnosti platforme BALKAN EVENTS. Dokument je v pripravi za pravni pregled pred objavo.',termsTitle:'Pogoji uporabe',termsPending:'Pogoji uporabe platforme BALKAN EVENTS. Dokument je v pripravi za pravni pregled pred objavo.',refundTitle:'Pravilnik o vračilih in odpovedih',refundPending:'Pravilnik o vračilih kupnine in odpovedih dogodkov. Dokument je v pripravi za pravni pregled pred objavo.',contactLabel:'Kontakt:',
    mfaTitle:'Potrditev MFA',mfaPrompt:'Vnesi TOTP ali obnovitveno kodo',code:'Koda',confirm:'Potrdi',loginFailed:'Prijava ni uspela. Preveri podatke.',serverConnectionError:'Povezava s strežnikom trenutno ni mogoča. Poskusi znova.',invalidCode:'Koda ni pravilna ali je potekla.',passwordMinLength:'Geslo mora vsebovati vsaj 8 znakov.',registrationFailed:'Registracija ni uspela. Preveri podatke.',registrationError:'Napaka pri registraciji',creating:'Ustvarjanje...',categoriesLoadError:'Kategorij trenutno ni mogoče naložiti. Poskusi znova pozneje.',unknownCategory:'Kategorija ni bila najdena',citiesIntro:'Poišči dogodke v svojem mestu.',categoriesIntro:'Razišči dogodke po vrsti.',noCategories:'Ni kategorij',catalogUnavailable:'Katalog se nalaga ali API ni na voljo.',supportTitle:'Podpora',subject:'Zadeva',message:'Sporočilo',send:'Pošlji',loginToSend:'Za pošiljanje vprašanja se prijavite',sendFailed:'Pošiljanje ni uspelo',sendError:'Napaka pri pošiljanju',supportSent:'Vaše vprašanje je bilo poslano. Kmalu bomo odgovorili.',
  },
  ENG: {
    chooseLanguage: 'Choose language', login: 'Log in', logout: 'Log out',
    loadingProfile: 'Loading profile…', profileLoadError: 'Your profile data could not be loaded. Please try again.', profileLoginRequired: 'Please log in to view your profile.', accountLabel: 'USER ACCOUNT', myProfile: 'My profile', fullNameLabel: 'Full name', notProvided: 'Not provided', accountType: 'Account type', administrator: 'Administrator', userRole: 'User', orderTicketQr: 'View orders, tickets and QR codes', totalTickets: 'Total tickets', validTickets: 'Valid tickets', usedTickets: 'Used tickets', changePassword: 'Change password', currentPassword: 'Current password', newPassword: 'New password (at least 8 characters)', saving: 'Saving…', changePasswordButton: 'Change password', passwordMinError: 'The new password must contain at least 8 characters.', passwordChanged: 'Password changed. Please log in again for security.', passwordChangeFailed: 'Password change failed.', passwordChangeUnavailable: 'Your password cannot be changed right now.', findEvents: 'Find events', myTickets: 'My tickets', loginToViewTickets: 'Please log in to view your tickets.', ticket: 'TICKET', valid: 'VALID', used: 'USED', date: 'Date', location: 'Location', ticketType: 'Type', number: 'Number', order: 'Order', amount: 'Amount', fullScreen: 'Full screen', close: 'Close', downloadPdf: 'Download PDF', downloading: 'Downloading…', pdfDownloadError: 'The PDF cannot be downloaded right now. Please try again.', ticketsLoadError: 'Your tickets could not be loaded right now.', noPurchasedTickets: 'You have not purchased any tickets yet.', ticketStatus: 'Ticket status',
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
    performerRole:'Performer',
    checkoutTitle:'Checkout',checkoutNotice:'Stripe TEST MODE. The amount is loaded exclusively from the database. Payment is confirmed by webhook.',reference:'Reference',status:'Status',total:'Total',redirecting:'Redirecting…',payByCard:'Pay by card (TEST)',stripeNoUrl:'Stripe did not return a URL',missingOrderId:'Missing order ID',loadOrderError:'Unable to load order',checkoutSessionError:'Error creating Checkout session',testCardNotice:'Use test card 4242 4242 4242 4242',reservedOrder:'Reserved',
    organizerTermsTitle:'Organizer terms',organizerTermsText:'Terms of use of the platform for event organizers. This document is being prepared for legal review.',ticketConditionsTitle:'Ticket purchase terms',ticketConditionsText:'Terms for purchasing and using tickets on the BALKAN EVENTS platform. This document is being prepared for legal review.',
    faq1q:"How do I buy a ticket?",faq1a:"Choose an event and ticket category, add it to your cart and pay. After payment, you will receive an email with a QR code.",faq2q:"How do I show my ticket at the entrance?",faq2a:"Open the link in your email or go to My Tickets. Show the QR code on your screen.",faq3q:"Can I get a refund for a ticket?",faq3a:"Refunds are subject to the event organizer's refund policy. Contact us if you need help.",faq4q:"What if I do not receive an email?",faq4a:"Check your spam folder. If the email has not arrived, log in and open My Tickets.",faq5q:"How do I become an organizer?",faq5a:"Register and select Become an Organizer. After verification, you can create events.",faq6q:"Which payment methods do you accept?",faq6a:"We accept major credit and debit cards through Stripe.",
    aboutTitle:'About us',aboutDescription:'BALKAN EVENTS is a platform for discovering events and selling tickets across the Balkans. It is owned by BAYA eSIM LLC, USA.',aboutPending:'This page is being prepared for legal review.',contactTitle:'Contact',contactIntro:'Have a question? Get in touch.',contactSent:'Message sent!',contactReply:'We will reply as soon as possible.',name:'Name',faqTitle:'Frequently asked questions',faqIntro:'Answers to common questions.',faqNotFound:'Did not find your answer?',contactUs:'Contact us',cookiesTitle:'Cookie policy',cookiesText:'We use cookies for platform functionality, analytics and to improve the user experience. Details will be updated after legal review.',forgotTitle:'Forgot password',checkEmail:'Check your email.',error:'Error',networkError:'Network error',backToLogin:'Back to login',newPasswordTitle:'New password',token:'Token',setPassword:'Set password',discoverTitle:'Discover events',upcoming:'Upcoming',thisWeekend:'This weekend',recentlyAdded:'Recently added',noEventsYet:'No events yet.',noUpcoming:'No upcoming events.',endOfList:'End of list',loadingEnglish:'Loading...',countries:'Countries',countryCatalog:'ISO data from the catalogue.',noCountryData:'No data available or the API is unavailable.',
    privacyTitle:'Privacy policy',privacyPending:'Privacy policy for the BALKAN EVENTS platform. This document is being prepared for legal review before publication.',termsTitle:'Terms of use',termsPending:'Terms of use for the BALKAN EVENTS platform. This document is being prepared for legal review before publication.',refundTitle:'Refund and cancellation policy',refundPending:'Refund and event cancellation policy. This document is being prepared for legal review before publication.',contactLabel:'Contact:',
    mfaTitle:'MFA verification',mfaPrompt:'Enter your TOTP or recovery code',code:'Code',confirm:'Confirm',loginFailed:'Login failed. Please check your details.',serverConnectionError:'Unable to connect to the server right now. Please try again.',invalidCode:'The code is incorrect or has expired.',passwordMinLength:'Your password must contain at least 8 characters.',registrationFailed:'Registration failed. Please check your details.',registrationError:'Registration error',creating:'Creating...',categoriesLoadError:'Unable to load categories. Please try again later.',unknownCategory:'Category not found',citiesIntro:'Find events in your city.',categoriesIntro:'Explore events by type.',noCategories:'No categories',catalogUnavailable:'The catalogue is loading or the API is unavailable.',supportTitle:'Support',subject:'Subject',message:'Message',send:'Send',loginToSend:'Please log in to submit a request',sendFailed:'Sending failed',sendError:'Error sending your request',supportSent:'Your request has been sent. We will reply soon.',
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

  const setLanguage = useCallback((next: LanguageCode) => {
    setLanguageState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
    setHasSelectedLanguage(true);
  }, []);

  const value = useMemo<LanguageContextValue>(() => ({
    language,
    setLanguage,
    hasSelectedLanguage,
    t: (key) => translations[language][key] || translations.BS[key],
  }), [language, hasSelectedLanguage, setLanguage]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}
