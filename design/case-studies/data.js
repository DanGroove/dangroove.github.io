// Project records follow the hand-off shape. All page vocabulary and colours live here.
const DATA = {
  "ROW": [
    "spadina",
    "buildings",
    "move",
    "lennietv",
    "hmc-website",
    "hmc-report",
    "oneburlington"
  ],
  "CRAFTS": [
    "Print",
    "Video",
    "Motion",
    "Screen"
  ],
  "CLIENTS": {
    "lennard": {
      "name": "Lennard",
      "chip": "var(--client-lennard)",
      "tx": "var(--client-lennard-text)"
    },
    "hmc": {
      "name": "HMC Connections",
      "chip": "var(--client-hmc)",
      "tx": "var(--client-hmc-text)"
    },
    "obu": {
      "name": "OneBurlington",
      "chip": "var(--client-obu)",
      "tx": "var(--client-obu-text)"
    }
  },
  "tokens": {
    "post-feed": "#f4f2ee",
    "post-card": "#ffffff",
    "post-ink": "#191919",
    "post-grey": "#666666",
    "post-blue": "#0a66c2",
    "post-rule": "#e5e5e5",
    "post-avatar-skin": "#bc967e",
    "post-avatar-hair": "#46392f",
    "phone-camera": "#050505",
    "phone-camera-rim": "#1b1a1a",
    "email-margin": "rgb(244, 242, 240)",
    "ink": "#151314",
    "row-rail": "#4A4541",
    "row-thumb": "#9A948D",
    "row-thumb-active": "#C9C4BD",
    "paper": "#F7F6F3",
    "red": "#F0484F",
    "line": "#2E2B29",
    "mid": "#4A4541",
    "dim": "#9A948D",
    "note": "#C9C4BD",
    "land": "#1F1C1D",
    "check-1": "#FFFFFF",
    "check-2": "#CCCCCC",
    "muted": "#B9B4AE",
    "warm": "#FF8A4C",
    "night": "#3B3735",
    "slate": "#706966",
    "board": "#5A5552",
    "deep": "#0F0E0E",
    "tone-1": "#fff",
    "app-hubspot": "#FF7A59",
    "app-drupal": "#009CDE",
    "app-figma": "#000",
    "figma-1": "#FF3737",
    "figma-2": "#FF7237",
    "figma-3": "#874FFF",
    "figma-4": "#00B6FF",
    "figma-5": "#24CB71",
    "tone-2": "#001E36",
    "tone-3": "#31A8FF",
    "tone-4": "#330000",
    "tone-5": "#FF9A00",
    "tone-6": "#49021F",
    "tone-7": "#FF3366",
    "tone-8": "rgba(0, 0, 0, .5)",
    "tone-9": "rgba(247, 246, 243, .22)",
    "tone-10": "rgba(15, 14, 14, 0)",
    "tone-11": "rgba(15, 14, 14, .92)",
    "tone-12": "#F3F1EC",
    "tone-13": "rgba(0, 0, 0, .4)",
    "tone-14": "#E9E5DC",
    "tone-15": "rgba(243, 241, 236, .9)",
    "tone-16": "rgba(21, 19, 20, .8)",
    "tone-17": "rgba(0, 0, 0, .45)",
    "tone-18": "rgba(0, 0, 0, .28)",
    "tone-19": "#0B0A0A",
    "tone-20": "rgba(247, 246, 243, .07)",
    "mark-red": "#C0262E",
    "mark-paper": "#F7F6F3",
    "client-lennard": "#FF4C00",
    "client-lennard-text": "#FFFFFF",
    "client-hmc": "#0D7247",
    "client-hmc-text": "#FFFFFF",
    "client-obu": "#045484",
    "client-obu-text": "#FFFFFF",
    "piece-tone-1": "rgba(21, 19, 20, .82)",
    "piece-tone-2": "rgba(21, 19, 20, .35)",
    "piece-tone-3": "#000",
    "piece-tone-4": "rgba(21, 19, 20, .78)",
    "piece-tone-5": "rgba(247, 246, 243, .28)",
    "piece-tone-6": "rgba(21, 19, 20, .07)",
    "piece-tone-7": "rgba(21, 19, 20, .5)",
    "piece-tone-8": "rgba(15, 14, 14, .95)",
    "piece-tone-9": "#00005B",
    "piece-tone-10": "#9999FF",
    "piece-tone-11": "#470137",
    "piece-tone-12": "#FF61F6",
    "sc-graphite": "color-mix(in srgb, var(--ink) 78%, var(--mid))",
    "sc-edge": "var(--mid)",
    "sc-sheet": "var(--paper)",
    "sc-page-edge": "var(--tone-14)",
    "sc-cast": "var(--tone-18)",
    "sc-contact": "var(--tone-8)"
  },
  "bands": [
    "#1F1C1D",
    "#1C1A1A",
    "#1A1718",
    "#181516",
    "#161415",
    "#141213",
    "#131112"
  ],
  "layout": {
    "finalRatio": 2.39,
    "finalGap": 4.72,
    "mapBox": 1.66,
    "flipBox": 2.3,
    "flipTurn": 900,
    "flipEase": "cubic-bezier(.45, 0, .25, 1)",
    "flipPerspective": 2.5,
    "flipStrips": 12,
    "flipBend": 56,
    "flipSamples": 60,
    "flipOverlap": 1.2
  },
  "apps": {
    "ps": "Ps",
    "ai": "Ai",
    "id": "Id",
    "ae": "Ae",
    "pr": "Pr",
    "xd": "Xd",
    "dr": "Dr",
    "hs": "Hs"
  },
  "ui": {
    "postSearch": "Search",
    "postFollow": "Follow",
    "postLike": "Like",
    "postComment": "Comment",
    "postRepost": "Repost",
    "postSend": "Send",
    "postHome": "Home",
    "postVideo": "Video",
    "postNetwork": "My Network",
    "postNotifications": "Notifications",
    "postJobs": "Jobs",

    "title": "Case studies",
    "mark": "Dan",
    "siteMenu": "Site menu, a stand-in here",
    "journey": "Journey",
    "caseStudies": "Case studies",
    "work": "Work",
    "contact": "Contact",
    "menu": "Menu",
    "crafts": "Crafts used",
    "notUsed": " (not used)",
    "piece": "Piece to come",
    "see": "See the case study",
    "seeAria": "See the case study: ",
    "bedrock": "Bedrock",
    "bottom": "The bottom",
    "bedTitle": {
      "text": "That\u2019s everything I\u2019ve buried here, for now.",
      "draft": true
    },
    "bedLine": {
      "text": "You\u2019ll find my smaller jobs and one-offs on the Work page.",
      "draft": true
    },
    "talk": "Let\u2019s talk",
    "landingTitle": {
      "text": "You found the X.",
      "draft": true
    },
    "landingLine": {
      "text": "Go ahead and dig. Every chest holds one of my projects, from first sketch to final cut.",
      "draft": true
    },
    "xTitle": "X marks the work",
    "xLine": "case studies and everything else",
    "dig": "Dig here",
    "keep": "Keep digging",
    "surface": "Back to the surface",
    "next": "Next: ",
    "nextChest": "Next chest: ",
    "all": "All case studies",
    "down": "Dig down",
    "role": "Role",
    "tools": "Tools",
    "formats": "Formats",
    "jump": "Jump to a layer",
    "under": "Under the surface",
    "brief": "The brief",
    "took": "What I took with me",
    "back": "Back one step",
    "prevPages": "Previous pages",
    "nextPages": "Next pages",
    "pageSeparator": " \u00b7 ",
    "of": " of ",
    "rebuild": "Build it again",
    "stillBuried": {
      "text": "Still buried",
      "draft": true
    },
    "buriedAria": ", still buried",
    "withLabel": "With",
    "surfaceStrat": "The surface",
    "finalTitle": {
      "text": "Final cut.",
      "draft": true
    },
    "part": "My part",
    "briefBlank": "What the client asked for goes here, in a line or two of your own.",
    "tookBlank": "One line of your own goes here: what this project taught you.",
    "close": "Close",
    "previous": "Previous",
    "nextPiece": "Next",
    "look": "Look closer: ",
    "compare": "Compare ",
    "compareKeys": ". Drag, or use the arrow keys.",
    "prevPage": "Previous page",
    "nextPage": "Next page",
    "growPage": "Look closer at this page",
    "noSound": " \u00b7 no sound",
    "pause": "Pause: ",
    "play": "Play: ",
    "position": "Position: ",
    "couldNotLoad": "Couldn\u2019t load",
    "soundOn": "Sound is on. Turn it off",
    "soundOff": "Sound is off. Turn it on",
    "playLarger": "Play it larger",
    "playWord": "Play",
    "clipsWord": " clips",
    "noSoundComma": ", no sound",
    "pressPlay": ". Press one to play it.",
    "pressLook": ". Press one to look closer.",
    "whichPage": "Which page",
    "fullLength": ", at full length",
    "movePage": "Move the page up and down",
    "scrollPage": "Scroll the page",
    "stopPage": "Stop",
    "backTop": "Back to the top",
    "captionSeparator": ": ",
    "commaSeparator": ", ",
    "percent": "%",
    "timeSeparator": ":",
    "timeSlash": " / ",
    "similar": "Similar work",
    "similarEmails": "Their HubSpot emails",
    "flyerFor": "The flyer for "
  },
  "CASES": [
    {
      "id": "spadina",
      "title": "39 Spadina Road",
      "client": "lennard",
      "when": "2025 to 2026",
      "crafts": [
        1,
        0,
        1,
        1
      ],
      "line": {
        "text": "I gave this listing a 12-page flyer, gallery images, a web listing, a HubSpot email and a 28-second animation.",
        "draft": true
      },
      "cover": "spa-page-1",
      "coverAr": 0.7726136931534233,
      "role": {
        "text": "Flyer layout and graphics, gallery images, web listing in Drupal, HubSpot email, listing animation",
        "draft": true
      },
      "tools": "InDesign, Photoshop, Drupal, HubSpot, After Effects",
      "brief": {
        "text": "Market an 8,368 SF building near Spadina and Bloor with one look across print, web, email and LinkedIn, and keep every piece current as the listing changes."
      },
      "took": {
        "text": "Design for the update, not just the launch."
      },
      "formats": "12-page flyer, 13 gallery images, web listing, HubSpot email in three versions, 28-second square animation",
      "final": {
        "text": {
          "text": "One listing from start to finish: on paper, on the web, in the inbox and in motion.",
          "draft": true
        },
        "items": [
          {
            "k": "page",
            "img": "spa-page-1",
            "ar": 0.7726136931534233,
            "h": 1,
            "cover": 1,
            "alt": "The flyer, cover"
          },
          {
            "k": "win",
            "img": "spa-listing-top",
            "ar": 1.6,
            "h": 1,
            "alt": "The web listing on Lennard\u2019s website, top of the page"
          },
          {
            "k": "phone",
            "img": "spa-email-2026-04-p",
            "fill": 1,
            "h": 1,
            "alt": "The HubSpot email on a phone, top of the email"
          },
          {
            "k": "phone",
            "img": "spa-anim-details",
            "h": 1,
            "post": {
              "name": "Lennard Commercial Realty",
              "text": {
                "text": "39 Spadina Road, Toronto: 8,368 SF available for sale near the corner of Spadina Road and Bloor Street W, 10 minutes from Toronto\u2019s downtown core.",
                "draft": true
              }
            },
            "alt": "The listing animation in a LinkedIn post on a phone"
          }
        ]
      },
      "layers": [
        {
          "id": "flyer",
          "name": "The flyer",
          "app": "id",
          "tool": "InDesign",
          "when": "April 2025 to June 2026",
          "title": {
            "text": "The flyer.",
            "draft": true
          },
          "part": {
            "text": "I laid out all 12 pages in InDesign and updated them each time the listing changed: school space, office space, then the price reduction"
          },
          "text": {
            "text": "Here\u2019s the flyer as it is today. Flip through it from the cover to the back cover.",
            "draft": true
          },
          "kind": "flip",
          "what": "Flyer",
          "ar": 1.5444015444015444,
          "nar": 1.34,
          "narp": 1.22,
          "pages": [
            [
              "Cover",
              "spa-page-1",
              0.7726136931534233
            ],
            [
              "Aerial",
              "spa-s1",
              1.5444015444015444
            ],
            [
              "Area map",
              "spa-s2",
              1.5444015444015444
            ],
            [
              "From above",
              "spa-s3",
              1.5444015444015444
            ],
            [
              "Floor plans",
              "spa-s4",
              1.5444015444015444
            ],
            [
              "To Bay and Bloor",
              "spa-s5",
              1.5444015444015444
            ],
            [
              "Photo gallery",
              "spa-s6",
              1.5444015444015444
            ],
            [
              "Back cover",
              "spa-page-12",
              0.7726136931534233
            ]
          ],
          "backCover": true
        },
        {
          "id": "gallery",
          "name": "The gallery images",
          "app": "ps",
          "tool": "Photoshop",
          "when": "April 2025 to May 2026",
          "title": {
            "text": "The gallery images.",
            "draft": true
          },
          "part": {
            "text": "I prepared all thirteen",
            "draft": true
          },
          "text": {
            "text": "Before the listing went up, I cropped every gallery image to fit and added the outlines, street names and transit and parking markers.",
            "draft": true
          },
          "kind": "set",
          "wide": 1,
          "tar": 2,
          "cols": 5,
          "colsP": 3,
          "noun": "images",
          "nar": 2.57,
          "narp": 0.99,
          "tiles": [
            {
              "img": "spa-g01",
              "cap": "Main exterior"
            },
            {
              "img": "spa-g02",
              "cap": "Aerial with the CN Tower"
            },
            {
              "img": "spa-g03",
              "cap": "Classroom 1"
            },
            {
              "img": "spa-g04",
              "cap": "Classroom 2"
            },
            {
              "img": "spa-g05",
              "cap": "Classroom 3"
            },
            {
              "img": "spa-g06",
              "cap": "Classroom 4"
            },
            {
              "img": "spa-g07",
              "cap": "Kitchen"
            },
            {
              "img": "spa-g08",
              "cap": "Music room"
            },
            {
              "img": "spa-g09",
              "cap": "Room with a fireplace"
            },
            {
              "img": "spa-g10",
              "cap": "Teacher room"
            },
            {
              "img": "spa-g11",
              "cap": "Aerial with transit and parking"
            },
            {
              "img": "spa-g12",
              "cap": "Aerial with transit and parking, closer"
            },
            {
              "img": "spa-g13",
              "cap": "Aerial with the outline"
            }
          ],
          "fitPit": true
        },
        {
          "id": "listing",
          "name": "The web listing",
          "app": "dr",
          "tool": "Drupal",
          "when": "May 2026",
          "title": {
            "text": "The web listing.",
            "draft": true
          },
          "part": {
            "text": "I built it using the Drupal interface and prepared everything that went on it",
            "draft": true
          },
          "text": {
            "text": "I built the listing page on Lennard\u2019s website using the Drupal interface. Here\u2019s the whole page, captured as it looks today.",
            "draft": true
          },
          "kind": "long",
          "what": "Web listing",
          "nar": 1.3,
          "narp": 0.8,
          "pages": [
            {
              "name": "Listing page",
              "img": "spa-listing",
              "w": 1440,
              "h": 2152
            }
          ]
        },
        {
          "id": "email",
          "name": "The HubSpot email",
          "app": "hs",
          "tool": "HubSpot",
          "when": "April 2025 to April 2026",
          "title": {
            "text": "The HubSpot email.",
            "draft": true
          },
          "part": {
            "text": "I built it in HubSpot and prepared its images",
            "draft": true
          },
          "text": {
            "text": "I built the listing\u2019s email in HubSpot and kept it up to date as the listing changed: first as school space, then as office space, then with the price reduction. Here\u2019s the latest version.",
            "draft": true
          },
          "kind": "long",
          "what": "HubSpot email",
          "nar": 1.15,
          "narp": 0.8,
          "pages": [
            {
              "name": "April 2026",
              "img": "spa-email-2026-04",
              "w": 1360,
              "h": 5994,
              "imgp": "spa-email-2026-04-p",
              "wp": 1080,
              "hp": 10806
            }
          ]
        },
        {
          "id": "anim",
          "name": "The listing, in motion",
          "app": "ae",
          "tool": "After Effects",
          "when": "May 2026",
          "title": {
            "text": "The listing, in motion.",
            "draft": true
          },
          "part": {
            "text": "I animated all 28 seconds in After Effects, from the opening logo to the agent\u2019s card"
          },
          "text": {
            "text": "I turned the listing into a square animation for LinkedIn. The logo opens, the cover builds itself, and then come the details, the labelled aerial and the agent\u2019s card.",
            "draft": true
          },
          "kind": "clip",
          "nar": 1.02,
          "narp": 0.95,
          "clips": [
            {
              "src": "spa-anim-full",
              "poster": "spa-anim",
              "ar": 1,
              "len": 28,
              "cap": "Square, 28 seconds"
            }
          ]
        }
      ],
      "scene": {
        "kind": "flyer",
        "pics": [
          "spa-page-1",
          "spa-s1",
          "spa-anim"
        ],
        "clips": [
          {
            "at": 2,
            "src": "spa-anim-full"
          }
        ]
      },
      "similar": {
        "title": {
          "text": "Same process, more listings.",
          "draft": true
        },
        "text": {
          "text": "I\u2019ve done the same for a lot of Lennard\u2019s listings: the flyer, the web listing and the HubSpot images. Here are two more.",
          "draft": true
        },
        "items": [
          {
            "img": "sim-324-dundas",
            "ar": 0.7733419188667096,
            "name": "324\u2013326 Dundas Street W"
          },
          {
            "img": "sim-1270-central-pkwy",
            "ar": 0.7733419188667096,
            "name": "1270 Central Parkway W, Mississauga"
          }
        ]
      }
    },
    {
      "id": "buildings",
      "title": "Toronto\u2019s Notable Building Series",
      "short": "Notable Building Series",
      "client": "lennard",
      "when": "2026",
      "crafts": [
        0,
        1,
        1,
        1
      ],
      "line": {
        "text": "A weekly video series. I edited the episodes and made the captions, graphics and thumbnails.",
        "draft": true
      },
      "cover": "nbs-t1",
      "coverAr": 0.5625,
      "role": {
        "text": "Editor, motion designer and designer",
        "draft": true
      },
      "tools": "Premiere Pro, After Effects, InDesign, Photoshop",
      "brief": "Turn the broker\u2019s weekly pick of a notable Toronto building into a LinkedIn series, with every episode cut, captioned and dressed so the whole run looks like one show.",
      "took": "Build the templates first, and every week after gets easier.",
      "formats": "Series intro, 5 weekly vertical videos, 9 motion graphics templates, 8 thumbnails, captions",
      "withWhom": {
        "text": "The broker wrote and hosted the series, and a hired videographer shot weeks 1 to 3.",
        "draft": true
      },
      "final": {
        "text": {
          "text": "One building a week on LinkedIn, each one cut, captioned and dressed in the same set of graphics.",
          "draft": true
        },
        "items": [
          {
            "k": "phone",
            "img": "nbs-t1",
            "h": 1,
            "cover": 1,
            "alt": "The week 1 thumbnail on a phone"
          },
          {
            "k": "phone",
            "img": "nbs-w1",
            "h": 1,
            "alt": "The open of week 1 on a phone"
          },
          {
            "k": "phone",
            "img": "nbs-w4",
            "h": 1,
            "alt": "The week 4 stat card on a phone"
          }
        ]
      },
      "layers": [
        {
          "id": "thumbs",
          "name": "The thumbnails",
          "app": "id",
          "tool": "InDesign and Photoshop",
          "when": "October 2026",
          "title": {
            "text": "The thumbnails.",
            "draft": true
          },
          "part": {
            "text": "I designed all eight. The building photos are CoStar\u2019s, and I graded them.",
            "draft": true
          },
          "text": {
            "text": "One for each building, made to look like a set when they sit side by side.",
            "draft": true
          },
          "kind": "set",
          "wide": 1,
          "tar": 0.5625,
          "cols": 8,
          "colsP": 4,
          "noun": "thumbnails",
          "nar": 3.4,
          "narp": 1.06,
          "tiles": [
            {
              "img": "nbs-t1",
              "cap": "Week 1, TD Centre"
            },
            {
              "img": "nbs-t2",
              "cap": "Week 2, First Canadian Place"
            },
            {
              "img": "nbs-t3",
              "cap": "Week 3, Bay Adelaide Centre"
            },
            {
              "img": "nbs-t4",
              "cap": "Week 4, Scotia Plaza"
            },
            {
              "img": "nbs-t5",
              "cap": "Week 5, Exchange Tower"
            },
            {
              "img": "nbs-t6",
              "cap": "Week 6, Commerce Court West"
            },
            {
              "img": "nbs-t7",
              "cap": "Week 7, Commerce Court North"
            },
            {
              "img": "nbs-t8",
              "cap": "Final week, CIBC Square"
            }
          ]
        },
        {
          "id": "episodes",
          "name": "The episodes",
          "app": "pr",
          "tool": "Premiere Pro",
          "when": "October 2026",
          "title": {
            "text": "The episodes.",
            "draft": true
          },
          "part": {
            "text": "I edited them and added the captions and graphics",
            "draft": true
          },
          "text": {
            "text": "Here are three moments from the series: how week 1 opens, the stat card from week 4, and the question card from week 7.",
            "draft": true
          },
          "kind": "clip",
          "nar": 1.42,
          "narp": 1.1,
          "clips": [
            {
              "src": "nbs-w1",
              "poster": "nbs-w1",
              "ar": 0.5625,
              "len": 19,
              "cap": "Week 1, the open",
              "sound": 1,
              "phone": 1
            },
            {
              "src": "nbs-w4",
              "poster": "nbs-w4",
              "ar": 0.5625,
              "len": 13,
              "cap": "Week 4, the stat card",
              "sound": 1,
              "phone": 1
            },
            {
              "src": "nbs-w7",
              "poster": "nbs-w7",
              "ar": 0.5625,
              "len": 18,
              "cap": "Week 7, the question card",
              "sound": 1,
              "phone": 1
            }
          ],
          "link": {
            "text": "Watch the full series on Ethan\u2019s LinkedIn",
            "draft": true
          }
        },
        {
          "id": "graphics",
          "name": "The graphics",
          "app": "ae",
          "tool": "After Effects",
          "when": "October 2026",
          "title": {
            "text": "The graphics.",
            "draft": true
          },
          "part": {
            "text": "I designed and built the templates",
            "draft": true
          },
          "text": {
            "text": "I built nine motion graphics templates once and reused them across the episodes. Here are five of them.",
            "draft": true
          },
          "kind": "set",
          "wide": 1,
          "tar": 0.5625,
          "cols": 5,
          "colsP": 3,
          "board": 1,
          "noun": "templates",
          "nar": 2.5,
          "narp": 0.8,
          "tiles": [
            {
              "img": "nbs-g-caption",
              "big": "nbs-g-caption-big",
              "still": "nbs-g-caption-still",
              "cap": "Animated caption"
            },
            {
              "img": "nbs-g-location",
              "big": "nbs-g-location-big",
              "still": "nbs-g-location-still",
              "cap": "Location card"
            },
            {
              "img": "nbs-g-stat",
              "big": "nbs-g-stat-big",
              "still": "nbs-g-stat-still",
              "cap": "Stat card"
            },
            {
              "img": "nbs-g-facts",
              "big": "nbs-g-facts-big",
              "still": "nbs-g-facts-still",
              "cap": "Fact list"
            },
            {
              "img": "nbs-g-question",
              "big": "nbs-g-question-big",
              "still": "nbs-g-question-still",
              "cap": "Question card"
            }
          ]
        },
        {
          "id": "intro",
          "name": "The series intro",
          "app": "pr",
          "tool": "Premiere Pro",
          "when": "April 2026",
          "title": {
            "text": "The series intro.",
            "draft": true
          },
          "part": {
            "text": "I cut it",
            "draft": true
          },
          "text": {
            "text": "A ten-second intro I cut in April, months before the first weekly episode went out, to show the creative direction I was taking the series towards."
          },
          "kind": "clip",
          "nar": 1.02,
          "narp": 0.82,
          "clips": [
            {
              "src": "nbs-intro",
              "poster": "nbs-intro",
              "ar": 0.5625,
              "len": 10,
              "cap": "The series intro",
              "sound": 1,
              "phone": 1
            }
          ]
        },
        {
          "id": "frames",
          "name": "The intro, frame by frame",
          "app": "pr",
          "tool": "Premiere Pro",
          "when": "April 2026",
          "title": {
            "text": "The intro, frame by frame.",
            "draft": true
          },
          "part": {
            "text": "I timed every cut and flash",
            "draft": true
          },
          "text": {
            "text": "Four frames from the ten seconds, and what each one does.",
            "draft": true
          },
          "kind": "set",
          "wide": 1,
          "tar": 0.5625,
          "cols": 4,
          "colsP": 4,
          "noun": "frames",
          "nar": 2.6,
          "narp": 1.2,
          "tiles": [
            {
              "img": "nbs-k1",
              "cap": "Ethan on the steps",
              "line": {
                "text": "Ethan talks to camera as he climbs the steps.",
                "draft": true
              }
            },
            {
              "img": "nbs-k2",
              "cap": "The white flash",
              "line": {
                "text": "A white flash brings in each tower.",
                "draft": true
              }
            },
            {
              "img": "nbs-k3",
              "cap": "Scotia Plaza",
              "line": {
                "text": "Five series buildings, a third of a second each.",
                "draft": true
              }
            },
            {
              "img": "nbs-k4",
              "cap": "Back on Ethan",
              "line": {
                "text": "Back on Ethan at the top of the steps.",
                "draft": true
              }
            }
          ]
        }
      ],
      "scene": {
        "kind": "phone",
        "pics": [
          "nbs-t1",
          "nbs-t4",
          "nbs-t7"
        ],
        "clips": [
          {
            "at": 0,
            "src": "nbs-w1"
          },
          {
            "at": 1,
            "src": "nbs-w4"
          },
          {
            "at": 2,
            "src": "nbs-w7"
          }
        ]
      }
    },
    {
      "id": "move",
      "title": "Make the Move animations",
      "short": "Make the Move",
      "client": "lennard",
      "when": "2026",
      "crafts": [
        0,
        0,
        1,
        1
      ],
      "line": {
        "text": "Five cards I designed and animated for Lennard\u2019s careers page.",
        "draft": true
      },
      "cover": "mtm-final",
      "coverAr": 1.1148272017837235,
      "role": {
        "text": "Designer and animator",
        "draft": true
      },
      "tools": "Illustrator, After Effects, Lottie",
      "brief": "Bring the reasons to work at Lennard to life on the careers page, starting from one still infographic, and make them play well on desktop and on phones.",
      "took": "Give each reason its own moment.",
      "formats": "Five animated cards in desktop and portrait layouts, with a playback spec for the web developer",
      "final": {
        "text": {
          "text": "Five cards, each one a reason to work at Lennard, with the numbers building up as you watch.",
          "draft": true
        },
        "items": [
          {
            "k": "win",
            "img": "mtm-final",
            "ar": 1.1148272017837235,
            "h": 1,
            "cover": 1,
            "alt": "The five finished cards, as they sit on the careers page"
          }
        ]
      },
      "layers": [
        {
          "id": "anim",
          "name": "All five, in motion",
          "app": "ae",
          "tool": "After Effects",
          "when": "October 2026",
          "title": {
            "text": "All five, in motion.",
            "draft": true
          },
          "part": {
            "text": "I designed and animated all five, and wrote the playback notes for the developer",
            "draft": true
          },
          "text": {
            "text": "Here are all five, playing once in reading order. I animated them in After Effects and exported them as Lottie files for the web.",
            "draft": true
          },
          "kind": "clip",
          "nar": 1.12,
          "narp": 1,
          "clips": [
            {
              "cards": [
                {
                  "lottie": "mtm-l1",
                  "box": [
                    39,
                    40,
                    625,
                    395
                  ],
                  "label": "Our commission splits are the best in the business. Lennard agents take home an average of 40% more."
                },
                {
                  "lottie": "mtm-l2",
                  "box": [
                    696,
                    140,
                    625,
                    295
                  ],
                  "label": "Lennard\u2019s incredible culture leads to a greater happiness rating. Other brokerages 6.5, Lennard Commercial 9.8."
                },
                {
                  "lottie": "mtm-l3",
                  "box": [
                    39,
                    467,
                    1282,
                    295
                  ],
                  "label": "Lennard\u2019s support team rocks! Sales support satisfaction: other brokerages 68%, Lennard Commercial 95%. Administrative support satisfaction: other brokerages 74%, Lennard Commercial 96%. Research support satisfaction: other brokerages 72%, Lennard Commercial 95%."
                },
                {
                  "lottie": "mtm-l4",
                  "box": [
                    39,
                    774,
                    625,
                    340
                  ],
                  "label": "Lennard\u2019s agent growth has exploded exponentially in the last fifteen years. More than 185 agents."
                },
                {
                  "lottie": "mtm-l5",
                  "box": [
                    696,
                    794,
                    625,
                    295
                  ],
                  "label": "Lennard agents have more opportunity to collaborate. Lennard Commercial: a connected network of agents. Other brokerages: a few separate pairs."
                }
              ],
              "stage": [
                1360,
                1220
              ],
              "poster": "mtm-final",
              "ar": 1.1147540983606556,
              "len": 13,
              "cap": "Desktop layout, 13 seconds",
              "paper": 1
            }
          ]
        },
        {
          "id": "start",
          "name": "Before anything moved",
          "app": "ai",
          "tool": "Illustrator",
          "when": "July 2026",
          "title": {
            "text": "Before anything moved.",
            "draft": true
          },
          "part": "",
          "text": {
            "text": "The same five points started out together, as one still infographic.",
            "draft": true
          },
          "kind": "pic",
          "img": "mtm-before",
          "ar": 1.6,
          "alt": "The five Make the Move stats as a still infographic: faces, bars, a line chart and stars",
          "nar": 1.5,
          "narp": 1.4
        }
      ],
      "scene": {
        "kind": "laptop",
        "pics": [
          "mtm-final"
        ],
        "clips": [
          {
            "at": 0,
            "layer": "anim"
          }
        ]
      }
    },
    {
      "id": "lennietv",
      "title": "LennieTV",
      "client": "lennard",
      "when": "2026",
      "crafts": [
        0,
        1,
        1,
        0
      ],
      "line": {
        "text": "The show on the office screens and its monthly Deal Board, which I rebuilt in After Effects.",
        "draft": true
      },
      "cover": "ltv-title",
      "coverAr": 1.7777777777777777,
      "role": {
        "text": "Designer and animator",
        "draft": true
      },
      "tools": "After Effects",
      "brief": "Rebuild the monthly Deal Board for the office screens so each month\u2019s deals go up in the same look, and give the show around it graphics to match.",
      "took": "Design for the screen across the room, not the one on my desk.",
      "formats": "The show\u2019s editions and a Deal Board every month, for the office screens",
      "final": {
        "text": {
          "text": "A show for the office screens, where every month\u2019s deals get a board of their own.",
          "draft": true
        },
        "items": [
          {
            "k": "page",
            "img": "ltv-title",
            "ar": 1.7777777777777777,
            "h": 1,
            "cover": 1,
            "alt": "The top performers title from the May and June 2026 edition"
          }
        ]
      },
      "layers": [
        {
          "id": "board",
          "name": "The Deal Board",
          "app": "ae",
          "tool": "After Effects",
          "when": "November 2026",
          "title": {
            "text": "The Deal Board.",
            "draft": true
          },
          "part": {
            "text": "I designed and animated the template, then each month\u2019s board",
            "draft": true
          },
          "text": {
            "text": "Every month, the latest deals go up on the office screens.",
            "draft": true
          },
          "kind": "clip",
          "nar": 1.4,
          "narp": 1.25,
          "clips": [
            {
              "src": "ltv-board",
              "poster": "ltv-board",
              "ar": 1.7777777777777777,
              "len": 73,
              "cap": "The October board, with placeholder names"
            }
          ],
          "note": {
            "text": "I\u2019ve swapped every name, tenant and address here for a placeholder.",
            "draft": true
          }
        },
        {
          "id": "show",
          "name": "The show\u2019s graphics",
          "app": "ae",
          "tool": "After Effects",
          "when": "July 2026",
          "title": {
            "text": "The show\u2019s graphics.",
            "draft": true
          },
          "part": {
            "text": "I designed and animated them",
            "draft": true
          },
          "text": {
            "text": "Here are three moments from the May and June edition: the opener rolling into the values board, the top performers title and the outro.",
            "draft": true
          },
          "kind": "clip",
          "tiles": 1,
          "nar": 1.02,
          "narp": 0.9,
          "clips": [
            {
              "src": "ltv-open",
              "poster": "ltv-open",
              "ar": 1.7777777777777777,
              "len": 31,
              "cap": "Opener and values"
            },
            {
              "src": "ltv-title",
              "poster": "ltv-title",
              "ar": 1.7777777777777777,
              "len": 8,
              "cap": "Title card"
            },
            {
              "src": "ltv-outro",
              "poster": "ltv-outro",
              "ar": 1.7777777777777777,
              "len": 14,
              "cap": "Outro"
            }
          ]
        }
      ],
      "scene": {
        "kind": "tv",
        "pics": [
          "ltv-title"
        ],
        "clips": [
          {
            "at": 0,
            "src": "ltv-title"
          }
        ]
      }
    },
    {
      "id": "hmc-website",
      "title": "HMC website redesign",
      "short": "HMC website",
      "draft": true,
      "client": "hmc",
      "when": "2021 to 2022",
      "crafts": [
        0,
        0,
        0,
        1
      ],
      "line": {
        "text": "I redesigned HMC\u2019s website, from the site map and style guide to the full page designs.",
        "draft": true
      },
      "cover": "hmc-home-top",
      "coverAr": 1.6,
      "role": {
        "text": "Designer",
        "draft": true
      },
      "tools": "Figma",
      "brief": "Give hmcconnections.com a fresh look and a clearer structure, from the site map to every page design.",
      "took": "Plan the structure before you design a single page.",
      "formats": "Site map, style guide, full page designs",
      "final": {
        "text": {
          "text": "A fresh website for HMC: how it\u2019s organised, how it looks and the pages themselves.",
          "draft": true
        },
        "items": [
          {
            "k": "win",
            "img": "hmc-home-top",
            "ar": 1.6,
            "h": 1,
            "cover": 1,
            "alt": "The home page design, top of the page"
          }
        ]
      },
      "layers": [
        {
          "id": "pages",
          "name": "The page designs",
          "app": "fg",
          "tool": "Figma",
          "when": "December 2021 to March 2022",
          "title": {
            "text": "The page designs.",
            "draft": true
          },
          "part": {
            "text": "I designed the pages",
            "draft": true
          },
          "text": {
            "text": "Scroll through three of the pages at full length: home, services and about us.",
            "draft": true
          },
          "kind": "long",
          "what": "Page design",
          "nar": 1.3,
          "narp": 0.8,
          "pages": [
            {
              "name": "Home",
              "img": "hmc-home",
              "w": 1440,
              "h": 5199
            },
            {
              "name": "Services",
              "img": "hmc-services",
              "w": 1440,
              "h": 2517
            },
            {
              "name": "About us",
              "img": "hmc-about",
              "w": 1440,
              "h": 3262
            }
          ]
        },
        {
          "id": "styles",
          "name": "The style guide",
          "app": "fg",
          "tool": "Figma",
          "when": "December 2021 to March 2022",
          "title": {
            "text": "The style guide.",
            "draft": true
          },
          "part": {
            "text": "I set the styles",
            "draft": true
          },
          "text": {
            "text": "I set the type and buttons once, so every page plays by the same rules.",
            "draft": true
          },
          "kind": "pic",
          "img": "hmc-styles",
          "ar": 0.5745,
          "alt": "The style guide: type sizes, colours and buttons",
          "nar": 1.02,
          "narp": 0.8
        },
        {
          "id": "map",
          "name": "The site map",
          "app": "fg",
          "tool": "Figma",
          "when": "December 2021 to March 2022",
          "title": {
            "text": "The site map.",
            "draft": true
          },
          "part": {
            "text": "I planned the structure",
            "draft": true
          },
          "text": {
            "text": "I mapped the whole site out as a tree, so every page has its place.",
            "draft": true
          },
          "kind": "pic",
          "img": "hmc-map",
          "ar": 0.6075,
          "alt": "The site map, drawn as a tree of pages",
          "nar": 1.02,
          "narp": 0.8
        }
      ],
      "scene": {
        "kind": "monitor",
        "pics": [
          "hmc-home-top"
        ],
        "page": {
          "img": "hmc-home"
        }
      }
    },
    {
      "id": "hmc-report",
      "title": "HMC 2020/21 Annual Report",
      "short": "HMC Annual Report",
      "draft": true,
      "client": "hmc",
      "when": "2021",
      "crafts": [
        1,
        0,
        0,
        0
      ],
      "line": {
        "text": "A 28-page annual report I designed and laid out, infographics and all.",
        "draft": true
      },
      "cover": "hmc-cover",
      "coverAr": 0.7725,
      "role": {
        "text": "Designer",
        "draft": true
      },
      "tools": "InDesign, Illustrator",
      "brief": "Tell the story of HMC\u2019s year in one report, with each program\u2019s results easy to take in at a glance. Work with multiple people to gather all the required information for the project.",
      "took": "Pull out the big numbers and let them do the talking.",
      "formats": "28-page annual report (PDF)",
      "final": {
        "text": {
          "text": "A whole year of HMC\u2019s work, told in 28 pages.",
          "draft": true
        },
        "items": [
          {
            "k": "page",
            "img": "hmc-cover",
            "ar": 0.7725,
            "h": 1,
            "cover": 1,
            "alt": "The annual report, cover"
          },
          {
            "k": "page",
            "img": "hmc-r1",
            "ar": 1.545595054095827,
            "h": 0.58,
            "alt": "The annual report, contents pages"
          }
        ]
      },
      "layers": [
        {
          "id": "report",
          "name": "The report",
          "app": "id",
          "tool": "InDesign",
          "when": "October 2021",
          "title": {
            "text": "The report.",
            "draft": true
          },
          "part": {
            "text": "I designed and laid out the report, infographics included",
            "draft": true
          },
          "text": {
            "text": "Flip through all 28 pages, cover to cover: the contents, the board\u2019s page and a spread for each of HMC\u2019s eleven programs and services, with their big numbers pulled out.",
            "draft": true
          },
          "kind": "flip",
          "what": "Annual report",
          "ar": 1.545595054095827,
          "nar": 1.34,
          "narp": 1.22,
          "pages": [
            [
              "Cover",
              "hmc-cover",
              0.7725
            ],
            [
              "Contents",
              "hmc-r1",
              1.545595054095827
            ],
            [
              "Board of directors",
              "hmc-p03",
              1.545595054095827
            ],
            [
              "Community settlement",
              "hmc-r2-whole",
              1.545595054095827
            ],
            [
              "Youth settlement",
              "hmc-p05",
              1.545595054095827
            ],
            [
              "Youth community connections",
              "hmc-p06",
              1.545595054095827
            ],
            [
              "Language program",
              "hmc-r3-whole",
              1.545595054095827
            ],
            [
              "Employment support",
              "hmc-r4-whole",
              1.545595054095827
            ],
            [
              "Community connections",
              "hmc-p09",
              1.545595054095827
            ],
            [
              "Transitional housing services",
              "hmc-p10",
              1.545595054095827
            ],
            [
              "Job coaching and active language acquisition",
              "hmc-p11",
              1.545595054095827
            ],
            [
              "Interpretation and translation",
              "hmc-p12",
              1.545595054095827
            ],
            [
              "Social innovation",
              "hmc-p13",
              1.545595054095827
            ],
            [
              "Administrative services",
              "hmc-p14",
              1.545595054095827
            ],
            [
              "Back cover",
              "hmc-back",
              0.7725
            ]
          ],
          "backCover": true
        }
      ],
      "scene": {
        "kind": "report",
        "pics": [
          "hmc-cover",
          "hmc-r1"
        ]
      }
    },
    {
      "id": "oneburlington",
      "title": "OneBurlington logo redesign",
      "short": "OneBurlington logo",
      "draft": true,
      "client": "obu",
      "when": "2020",
      "crafts": [
        0,
        0,
        1,
        0
      ],
      "line": {
        "text": "Eight rounds of a logo redesign, plus an animation that turns the old mark into mine.",
        "draft": true
      },
      "cover": "obu-mark",
      "coverAr": 1,
      "role": {
        "text": "Logo designer and animator",
        "draft": true
      },
      "tools": "Illustrator, After Effects",
      "brief": "Redesign OneBurlington\u2019s logo with a new mark and wordmark to replace the one they had.",
      "took": "Show the client options, but keep the one you believe in.",
      "formats": "Logo mark and wordmark, old-to-new logo animation",
      "final": {
        "text": {
          "text": "A 1 and a B in a ring. The client went another way in the end, but this is the one I\u2019d keep.",
          "draft": true
        },
        "items": [
          {
            "k": "page",
            "img": "obu-mark",
            "ar": 1,
            "h": 1,
            "cover": 1,
            "alt": "The 1B mark: a red 1 and a blue B in a red ring"
          },
          {
            "k": "page",
            "img": "obu-anim-1b",
            "ar": 1.3333333333333333,
            "h": 0.62,
            "alt": "A frame of the animation: the 1 and the B, before the ring closes around them"
          }
        ]
      },
      "layers": [
        {
          "id": "anim",
          "name": "From old to new",
          "app": "ae",
          "tool": "After Effects",
          "when": "July 2020",
          "title": {
            "text": "From old to new.",
            "draft": true
          },
          "part": {
            "text": "I animated it",
            "draft": true
          },
          "text": {
            "text": "The old logo comes apart, one star travels across, and the 1B draws itself in around it.",
            "draft": true
          },
          "kind": "clip",
          "nar": 1.4,
          "narp": 1.25,
          "clips": [
            {
              "src": "obu-anim",
              "poster": "obu-old",
              "ar": 1.7777777777777777,
              "len": 11,
              "cap": "Old logo to new, 11 seconds",
              "paper": 1
            }
          ]
        },
        {
          "id": "mark",
          "name": "The new mark",
          "app": "ai",
          "tool": "Illustrator",
          "when": "July 2020",
          "title": {
            "text": "The new mark.",
            "draft": true
          },
          "part": {
            "text": "I designed the 1B mark. The logo on the left is the one the client came to me with.",
            "draft": true
          },
          "text": {
            "text": "Their old logo, next to my 1B. Drag across to compare.",
            "draft": true
          },
          "kind": "wipe",
          "a": "obu-old",
          "b": "obu-new",
          "ar": 1.7777777777777777,
          "la": "Before",
          "lb": "After",
          "what": "the old logo with the new one",
          "altA": "The old logo: a tree of hands and stars, One Burlington, Celebrating Faith and Culture",
          "altB": "The new logo: the 1B in a ring over ONE BURLINGTON",
          "nar": 1.6,
          "narp": 1.5
        },
        {
          "id": "rounds",
          "name": "The rounds",
          "app": "ai",
          "tool": "Illustrator",
          "when": "July to August 2020",
          "title": {
            "text": "The rounds.",
            "draft": true
          },
          "part": {
            "text": "I designed every round",
            "draft": true
          },
          "text": {
            "text": "Eight rounds of ideas: the 1B in red and in green, a stacked ONE, a tree and hands, and a few other takes on the B.",
            "draft": true
          },
          "kind": "set",
          "tar": 1,
          "cols": 4,
          "colsP": 4,
          "noun": "rounds",
          "paper": 1,
          "nar": 1.6,
          "narp": 1.45,
          "tiles": [
            {
              "img": "obu-r1",
              "cap": "Round 1"
            },
            {
              "img": "obu-r2",
              "cap": "Round 2"
            },
            {
              "img": "obu-r3",
              "cap": "Round 3"
            },
            {
              "img": "obu-r4",
              "cap": "Round 4"
            },
            {
              "img": "obu-r5",
              "cap": "Round 5"
            },
            {
              "img": "obu-r6",
              "cap": "Round 6"
            },
            {
              "img": "obu-r7",
              "cap": "Round 7"
            },
            {
              "img": "obu-r8",
              "cap": "Round 8"
            }
          ]
        },
        {
          "id": "drafts",
          "name": "First drafts",
          "app": "ai",
          "tool": "Illustrator",
          "when": "June 2020",
          "title": {
            "text": "First drafts.",
            "draft": true
          },
          "part": {
            "text": "I drew the drafts",
            "draft": true
          },
          "text": {
            "text": "It started with letter pairs: an O and a B, then a 1 and a B in a circle, then colour and a wordmark.",
            "draft": true
          },
          "kind": "pic",
          "img": "obu-drafts",
          "ar": 0.7725,
          "alt": "A sheet of first drafts: letter pairs, the 1B in a circle, colour and wordmark trials",
          "nar": 1.02,
          "narp": 0.82
        }
      ],
      "scene": {
        "kind": "cards",
        "pics": [
          "obu-mark",
          "obu-r4"
        ]
      }
    }
  ]
};
