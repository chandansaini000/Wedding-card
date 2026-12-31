/* Centralized Wedding Configuration — Sonali Weds Suraj
 * Edit this file to update unconfirmed pre-wedding details, add actual couple
 * photographs, or enable the "Moments of Love" photo gallery.
 */
window.WEDDING_CONFIG = {
  monogram: 'SS',
  title: 'Sonali Weds Suraj',
  tagline: 'Royal Wedding Invitation',
  weddingDateISO: '2027-01-28T19:00:00+05:30',
  weddingDateDisplay: 'Thursday, 28 January 2027',
  weddingTimeDisplay: '7:00 PM IST',
  autoScrollDurationMs: 50000, // 50-second smooth auto scroll from top to bottom
  musicPath: 'assets/wedding-music.mp3',

  couple: {
    bride: {
      firstName: 'Sonali',
      fullName: 'Sonali Saini',
      role: 'Bride',
      lineage: 'Daughter of Late Smt. Saroj Devi & Shri Dinesh Kumar Saini.',
      grandparents: 'Granddaughter of Late Smt. Murti Devi & Shri Gangaram Saini.',
      note: 'Grace, warmth, and timeless charm — stepping into a beautiful new chapter surrounded by love and blessings.',
      photo: '',
      fallbackIllustration: 'assets/illustrated-couple.webp',
      isIllustration: true
    },
    groom: {
      firstName: 'Suraj',
      fullName: 'Suraj Saini',
      role: 'Groom',
      lineage: 'Son of Smt. Munni Devi & Shri Sompal Saini.',
      lineageHindi: 'सुपुत्र श्रीमती मुन्नी देवी पत्नी श्री सोमपाल सैनी',
      grandparents: 'Grandson of Late Smt. Phoolwati Devi & Late Shri Hulasiram Saini.',
      address: 'Mau. Marghati, Tanda Badli, Teh. Tanda, Dist. Rampur',
      note: 'Kindness, strength, and quiet devotion — beginning a lifelong journey of companionship and celebration.',
      photo: '',
      fallbackIllustration: 'assets/illustrated-couple.webp',
      isIllustration: true
    }
  },

  venue: {
    name: 'Bajwa Farm House',
    addressLine1: 'Shahpur Tigri, Buddhi Vihar, Sector 12',
    addressLine2: 'Moradabad, Uttar Pradesh 244103',
    fullAddress: 'Bajwa Farm House, Shahpur Tigri, Buddhi Vihar, Sector 12, Moradabad, Uttar Pradesh 244103',
    mapsSearchUrl: 'https://www.google.com/maps/search/?api=1&query=Bajwa+Farm+House,+Shahpur+Tigri,+Buddhi+Vihar,+Sector+12,+Moradabad,+Uttar+Pradesh+244103',
    mapsDirectionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Bajwa+Farm+House,+Shahpur+Tigri,+Buddhi+Vihar,+Sector+12,+Moradabad,+Uttar+Pradesh+244103'
  },

  rsvp: {
    whatsappNumber: '919359716648',
    displayNumber: '+91 9359716648'
  },

  hosts: {
    primaryName: 'Shri Dinesh Kumar Saini',
    contacts: [
      { label: '9359716648', tel: '+919359716648', whatsapp: '919359716648' },
      { label: '9410051028', tel: '+919410051028', whatsapp: '919410051028' },
      { label: '9758444739', tel: '+919758444739', whatsapp: '919758444739' }
    ]
  },

  confirmedEvents: [
    {
      id: 'barat',
      title: 'Barat Welcome',
      hindi: 'स्वागत बारात',
      date: 'Thursday, 28 January 2027',
      shortDate: '28 Jan 2027',
      time: '7:00 PM',
      venue: 'Bajwa Farm House, Moradabad',
      description: 'An auspicious royal welcome as the groom arrives with family, music, and warm celebration.',
      icon: 'brass-lamp'
    },
    {
      id: 'dinner',
      title: 'Wedding Dinner',
      hindi: 'प्रीतिभोज',
      date: 'Thursday, 28 January 2027',
      shortDate: '28 Jan 2027',
      time: '8:00 PM',
      venue: 'Bajwa Farm House, Moradabad',
      description: 'Join our families for a joyful feast under softly illuminated royal arches and floral decor.',
      icon: 'lotus'
    },
    {
      id: 'vidaai',
      title: 'Vidaai Ceremony',
      hindi: 'भीगी पलकें — तारों की छाँव में',
      date: 'Friday, 29 January 2027',
      shortDate: '29 Jan 2027',
      time: 'Under the Stars',
      venue: 'Bajwa Farm House, Moradabad',
      description: 'A tender farewell filled with blessings, prayers, and love as a new journey begins.',
      icon: 'crescent'
    }
  ],

  /* Haldi & Mehndi date confirmed: Tuesday, 26 January 2027.
   * Fill in time, dressCode, dressSwatch, and venue once finalized.
   */
  preWeddingEvents: [
    {
      id: 'haldi',
      title: 'Haldi',
      subtitle: 'Ceremony',
      image: 'assets/haldi-roses.webp',
      alt: 'Ornate gold bowl of haldi with pink roses and marigolds',
      confirmed: true,
      date: 'Tuesday, 26 January 2027',
      time: '',
      dressCode: '',
      dressSwatch: '',
      venue: ''
    },
    {
      id: 'mehndi',
      title: 'Mehndi',
      subtitle: 'Ceremony',
      image: 'assets/mehndi-tray.webp',
      alt: 'Gold mehndi tray with green henna cones and floral decorations',
      confirmed: true,
      date: 'Tuesday, 26 January 2027',
      time: '',
      dressCode: '',
      dressSwatch: '',
      venue: ''
    }
  ],

  gallery: {
    enabled: true,
    photos: [
      { src: 'assets/couple-closeup-cutout.png', caption: 'Together Forever', alt: 'Sonali and Suraj close-up portrait' },
      { src: 'assets/couple-arch-cutout.png', caption: 'Under the Floral Arch', alt: 'Sonali and Suraj full-length portrait under floral arch' },
      { src: 'assets/bride-cutout.png', caption: 'Sonali Saini', alt: 'Sonali Saini holding the Suraj and Sonali ring platter' },
      { src: 'assets/background-removed.png', caption: 'Suraj Saini', alt: 'Suraj Saini solo portrait' }
    ]
  },

  calendarEvent: {
    title: 'Sonali Weds Suraj — Royal Wedding Ceremony',
    description: 'You are warmly invited to celebrate the wedding of Sonali Saini & Suraj Saini.\nBarat Welcome: 7:00 PM | Wedding Dinner: 8:00 PM\nVenue: Bajwa Farm House, Shahpur Tigri, Buddhi Vihar, Sector 12, Moradabad, Uttar Pradesh 244103',
    location: 'Bajwa Farm House, Shahpur Tigri, Buddhi Vihar, Sector 12, Moradabad, Uttar Pradesh 244103',
    startUTC: '20270128T133000Z', // 28 Jan 2027, 7:00 PM IST
    endUTC: '20270128T203000Z'    // 29 Jan 2027, 2:00 AM IST
  },

  share: {
    title: 'Sonali Weds Suraj – Royal Wedding Invitation',
    text: 'With love & blessings, we invite you to celebrate the wedding of Sonali Saini & Suraj Saini on Thursday, 28 January 2027 at Bajwa Farm House, Moradabad.'
  }
};
