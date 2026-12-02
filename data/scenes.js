/* =========================================
   WEDDING DETAILS — EDIT EVERYTHING HERE
========================================= */

const wedding = {
  projectStatus: "live",
  theme: "chinese-luxury",
  //"chinese-luxury"
  //"ivory-gold"
  //"dark-luxury"
  couple: {
    groomFirstName: "Albert",
    groomFullName: "Albert Wijaya",

    brideFirstName: "Novia",
    brideFullName: "Novia Victoria"
  },

  invitation: {
    familyLine: "Together with their families",
    invitationLine: "we invite you to celebrate",
    promiseLine: "the beginning of our forever."
  },

  ceremony: {
    label: "Holy Matrimony",
    date: "11 January 2027",
    day: "Monday",
    time: "9:00 AM (Tentative)",

    venueName: "Venue to be announced",
    venueAddress: "Tanjung Pinang, Kepulauan Riau, Indonesia",

    mapsLink: ""
  },

  reception: {
    label: "Wedding Reception",
    date: "11 January 2027",
    day: "Monday",
    time: "6:30 PM – Until Finished",

    venueName: "Restaurant Seafood Kelong Shangrila",
    venueAddress: "Jl. Sei Jang Laut No. 5, Tanjung Pinang, Kepulauan Riau, Indonesia",

    mapsLink: "https://maps.app.goo.gl/zJqJTG4etCHyL9vQA"
  },


  dressCode: {
    title: "Dress Code",
    description: "Come as you are",

    note:
      "There is no specific dress code. We look forward to celebrating with you."
  },

  rsvp: {
    deadline: "",
    scriptUrl: "https://script.google.com/macros/s/AKfycbwhc_HlkI4a8GOtMUmirNQtDyi8tKLTkCqtTTOu2-HysIaV0SjLIoyMtL1Em_qq-vMUtg/exec",

    formLink: "",
    acceptLink: "",
    declineLink: "",

    whatsappNumber: "",
    whatsappMessage:
      "Hello Albert and Novia, I would like to confirm my attendance for your wedding."
  },

  wishes: {
    webAppUrl: "https://script.google.com/macros/s/AKfycbxDkJtfBkgp4XxpK3gV3WY3-Yt6jNb3vV3U7XHnUj4NQ5vgbAT78aRw4pvjHH5Dxcw4ZA/exec"
  },

  gift: {
    enabled: true,

    introduction:
      "Your presence and prayers are already the greatest gift to us. For those who wish to send a gift, you may use the details below.",

    bankName: "Bank Central Asia (BCA)",
    accountName: "Albert Wijaya",
    accountNumber: "3801768189",

    qrisImage: ""
  },

  contact: {
    groomPhone: "",
    bridePhone: ""
  }
};

const scenes = {
  arrival: {
    type: "weddingHero",

    groomName: wedding.couple.groomFirstName,
    brideName: wedding.couple.brideFirstName,

    familyText: wedding.invitation.familyLine,
    invitationText: wedding.invitation.invitationLine,
    futureText: wedding.invitation.promiseLine,

    button: "Open Invitation",
    next: "memoryBox"
  },
  memoryBox: {
    type: "box",
    smallText: "Something for our future",
    title: `${wedding.couple.groomFirstName} & ${wedding.couple.brideFirstName}`,
    body: "Tap the envelope to open your invitation.",
    next: "chapterIntro"
  },
  chapterIntro: {
    type: "formalInvitation",

    smallText: wedding.invitation.familyLine,

    groomName: wedding.couple.groomFullName,
    brideName: wedding.couple.brideFullName,
    groomParents: "Stefanus Antony & Dewi Sarawatie",
    brideParents: "Bakar Tan & Melly",

    invitationLine: "Request the honour of your presence",
    celebrationLine: "at the celebration of their marriage.",

    next: "coupleProfiles"
  },
  coupleProfiles: {
    type: "coupleProfiles",

    smallText: "The People Behind the Promise",
    title: "Meet the Couple",
    intro: "Two lives, two families, and one story becoming ours.",

    profiles: [
      {
        initial: "A",
        displayName: "Albert",
        fullName: "Albert Wijaya",
        relationship: "The Son of",
        parents: "Stefanus Antony & Dewi Sarawatie",
        image: "images/couple/albert.jpg",
        moveX: 2,
        moveY: 25,
        zoom: 1.0
      },
      {
        initial: "N",
        displayName: "Novia",
        fullName: "Novia Victoria",
        relationship: "The Daughter of",
        parents: "Bakar Tan & Melly",
        image: "images/couple/novia.jpg",
        moveX: -15,
        moveY: 45,
        zoom: 2.2
      }
    ],

    next: "weddingDetails"
  },
  weddingDetails: {
    type: "weddingDetails",

    smallText: "The Wedding Day",
    title: "Save the Moment",

    notice:
      "We would be delighted to have you celebrate this special day with us. Please find the event details below.",

    ceremony: wedding.ceremony,
    reception: wedding.reception,

    next: "ourJourney"
  },


  ourJourney: {
  type: "adventureCarousel",

  smallText: "A little about us",
  title: "Our Journey",

  intro:
    "Before this invitation became a possibility, there were ordinary days, unexpected adventures, and countless moments that slowly became ours.",

  images: [
    "images/adventures/01.webp",
    "images/adventures/02.webp",
    "images/adventures/03.webp",
    "images/adventures/04.webp",
    "images/adventures/05.webp",
    "images/adventures/06.webp",
    "images/adventures/07.webp",
    "images/adventures/08.webp",
    "images/adventures/09.webp",
    "images/adventures/10.webp",
    "images/adventures/11.webp",
    "images/adventures/12.webp",
    "images/adventures/13.webp",
    "images/adventures/14.webp",
    "images/adventures/15.webp",
    "images/adventures/16.webp",
    "images/adventures/17.webp",
    "images/adventures/18.webp",
    "images/adventures/19.webp",
    "images/adventures/20.webp",
    "images/adventures/21.webp",
    "images/adventures/22.webp",
    "images/adventures/23.webp",
    "images/adventures/24.webp",
    "images/adventures/25.webp",
    "images/adventures/26.webp"
    // "images/adventures/15.webp",
    // "images/adventures/16.webp",
    // "images/adventures/17.webp",
    // "images/adventures/18.webp",
    // "images/adventures/19.webp",
    // "images/adventures/20.webp",
    // "images/adventures/20.webp"
    
  ],

  reflection:
    "We did not arrive here through one perfect moment. We arrived through all the small moments in which we continued choosing each other.",

  finalText:
    "And now, we look forward to taking this next step surrounded by the people who have been part of our lives.",

  next: "guestDetails"
},

  guestDetails: {
    type: "guestDetails",

    smallText: "A few thoughtful details",
    title: "For Our Guests",

    isConcept: wedding.projectStatus === "concept",

    dressCode: wedding.dressCode,
    rsvp: wedding.rsvp,
    gift: wedding.gift,

    next: "futurePromise"
  },

  weddingWishes: {
    type: "weddingWishes",
    smallText: "A Note from Our Loved Ones",
    title: "Wedding Wishes",
    intro: "Leave us a wish as we begin this new chapter together.",
    webAppUrl: wedding.wishes.webAppUrl,
    next: "futurePromise"
  },

  closingInvitation: {
    type: "weddingClosing",

    smallText: "Until the day arrives",

    title: "With Love",

    body:
      "Thank you for being part of our story. We look forward to celebrating this meaningful day with you.",

    signature:
      `${wedding.couple.groomFirstName} & ${wedding.couple.brideFirstName}`,

    next: null
  },


  futurePromise: {
    type: "breath",

    lines: [
      "Two hearts,",
      "one promise,",
      "and a lifetime",
      "to choose each other."
    ],

    next: "closingInvitation"
  },
  everydayUs: {
    type: "chapter",
    smallText: "01",
    title: "The Everyday Us",
    next: "adventures",
    moments: [
      {
        image: "images/everyday-us/01.jpg",
        text: "I used to think the gym was only a place to work out."
      },
      {
        image: "images/everyday-us/02-srgb.jpg",
        text: "But somehow, our ordinary routines became some of my favorite memories."
      },
      {
        images: [
          "images/everyday-us/kite-left-srgb.jpg",
          "images/everyday-us/kite-right.jpg"
        ],
        text: "Not because the days were special. Because you were there."
      }
    ]
  },  
  adventures: {
    type: "adventureCarousel",
    smallText: "02",
    title: "Our Little Adventures",

    intro: "We visited so many places this year.",

    images: [
      "images/adventures/01.webp",
      "images/adventures/02.webp",
      "images/adventures/03.webp",
      "images/adventures/04.webp",
      "images/adventures/05.webp",
      "images/adventures/06.webp",
      "images/adventures/07.webp",
      "images/adventures/08.webp",
      "images/adventures/09.webp",
      "images/adventures/10.webp",
      "images/adventures/11.webp",
      "images/adventures/12.webp",
      "images/adventures/13.webp",
      "images/adventures/14.webp",
      "images/adventures/15.webp",
      "images/adventures/16.webp",
      "images/adventures/17.webp",
      "images/adventures/18.webp",
      "images/adventures/19.webp",
      "images/adventures/20.webp",
      "images/adventures/21.webp",
      "images/adventures/22.webp",
      "images/adventures/23.webp",
      "images/adventures/24.webp",
      "images/adventures/25.webp",
      "images/adventures/26.webp",
      "images/adventures/27.jpeg",
      "images/adventures/29.jpeg",
      "images/adventures/30.jpeg",
      "images/adventures/31.jpeg"     
    ],

    reflection:
      "Some were far, some were simple, but every trip felt better with you beside me.",

    finalText:
      "Years from now, I may forget the roads we took, but I’ll remember who I was walking with.",

    next: "mahjongMemory"
  },  
  mahjongMemory: {
    type: "mahjong",
    smallText: "A little game we know too well",
    title: "One Last Round?",
    body: "We played so many random Mahjong nights together. So before we continue...",
    next: "afterMahjongBreath"
  },

  afterMahjongBreath: {
    type: "breath",
    lines: [
      "Some memories are loud.",
      "Some are quiet.",
      "But all of them became ours."
    ],
    next: "funnyUs"
  },
  
  funnyUs: {
    type: "chapter",
    smallText: "03",
    title: "The Funniest Us",
    next: "littleThings",
    moments: [
      {
        image: "images/funny/01.jpeg",
        text: "Some of our best memories weren't planned at all."
      },
      {
        image: "images/funny/02.jpeg",
        text: "Sometimes all it took was one silly joke to make the whole day unforgettable."
      },
      {
        image: "images/funny/03.jpeg",
        text: "If someone asked me what happiness looked like... it would probably look something like this."
      }
    ]
  },

  littleThings: {
    type: "chapter",
    smallText: "04",
    title: "The Little Things",
    next: "reflection",
    moments: [
      {
        image: "images/little-things/little-things.jpg",
        text: "The biggest memories weren't always the biggest moments. They were the tiny things you probably didn't even realize I noticed."
      }
    ]
  },

  reflection: {
    type: "chapter",
    smallText: "05",
    title: "What This Year Meant",
    next: "finalLetter",
    moments: [
      {
        image: "images/reflection/reflection.jpg",
        text: "This year wasn't special because everything was perfect. It was special because we kept choosing each other through every ordinary and extraordinary moment."
      }
    ]
  },

  holdHand: {
    type: "holdHand",
    smallText: "Before the last letter...",
    title: "Hold my hand.",
    body: "Just for a little while.",
    next: "finalLetter"
  },

  beforeLetterBreath: {
    type: "breath",
    lines: [
      "And if you ever wonder",
      "where my heart feels safest...",
      "it is here.",
      "With you."
    ],
    next: "finalLetter"
  },

  finalLetter: {
    type: "letter",
    smallText: "One last thing...",
    title: "For You",
    body: "Thank you for being part of my days, my routines, my adventures, and my future. I hope this little memory box reminds you how loved you are.",
    next: "ending"
  },


  ending: {
    type: "ending",
    smallText: "Chapter Three ends here.",
    title: "See you in Chapter Four.",
    body: "Let’s make more memories together.",
    finalText: "Happy Anniversary.",
    next: null
  }
};

